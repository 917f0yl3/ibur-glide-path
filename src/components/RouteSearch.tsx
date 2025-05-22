import React, { useState, useEffect, useRef } from 'react';
import { Search, ArrowRight, Heart, Star, Bus, Route, PersonStanding } from 'lucide-react';
import { useBus } from '../context/BusContext';
import RouteDisplay from './RouteDisplay';
import LoadingAnimation from './LoadingAnimation';
import { toast } from "../components/ui/use-toast";
import { Input } from "./ui/input";
import { 
  findPimsWalkingTransferRoutes, 
  isCategoryBusRoute,
  findConnectingRoutesAfterWalking
} from '../utils/walkingUtils';

interface RouteSearchProps {
  initialFrom?: string;
  initialTo?: string;
}

const RouteSearch: React.FC<RouteSearchProps> = ({ initialFrom = '', initialTo = '' }) => {
  const { 
    busRoutes, 
    findAllRoutes,
    loading, 
    setLoading,
    addFavoriteRoute,
    favoriteRoutes,
    addRecentSearch
  } = useBus();
  
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [fromSuggestions, setFromSuggestions] = useState<string[]>([]);
  const [toSuggestions, setToSuggestions] = useState<string[]>([]);
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [randomFromSuggestions, setRandomFromSuggestions] = useState<string[]>([]);
  const [randomToSuggestions, setRandomToSuggestions] = useState<string[]>([]);
  const [useAdvancedRouting, setUseAdvancedRouting] = useState(true);
  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Extract all unique stops from all routes - do this whenever busRoutes changes
  const allStops = Array.isArray(busRoutes) 
    ? [...new Set(busRoutes.flatMap(route => route.stops))]
    : [];

  // Get bus routes that include a specific stop
  const getRoutesForStop = (stop: string) => {
    if (!stop || !busRoutes || busRoutes.length === 0) return [];
    
    return busRoutes.filter(route => 
      route.stops.some(s => s.toLowerCase() === stop.toLowerCase())
    );
  };

  // Generate exactly 5 random suggestions
  const getRandomSuggestions = () => {
    if (!allStops || allStops.length === 0) return [];
    if (allStops.length <= 5) return allStops;
    
    const randomStops: string[] = [];
    const usedIndices = new Set<number>();
    
    while (randomStops.length < 5) {
      const randomIndex = Math.floor(Math.random() * allStops.length);
      if (!usedIndices.has(randomIndex)) {
        usedIndices.add(randomIndex);
        randomStops.push(allStops[randomIndex]);
      }
    }
    
    return randomStops;
  };

  // Regenerate random suggestions whenever busRoutes changes
  useEffect(() => {
    if (allStops && allStops.length > 0) {
      setRandomFromSuggestions(getRandomSuggestions());
      setRandomToSuggestions(getRandomSuggestions());
    }
  }, [busRoutes]);

  // Auto search if both initial values are provided
  useEffect(() => {
    if (initialFrom && initialTo && !hasSearched) {
      handleSearch();
    }
  }, [initialFrom, initialTo, hasSearched]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (fromRef.current && !fromRef.current.contains(event.target as Node)) {
        setShowFromSuggestions(false);
      }
      if (toRef.current && !toRef.current.contains(event.target as Node)) {
        setShowToSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Handle from suggestions whenever allStops changes (to pick up new routes)
  useEffect(() => {
    if (from && allStops && allStops.length > 0) {
      const normalizedFrom = from.toLowerCase();
      const suggestions = allStops.filter(stop => {
        const stopLower = stop.toLowerCase();
        // Handle dash variations (e.g., "G-9" matches "G9" and vice versa)
        const stopNoDash = stopLower.replace(/-/g, '');
        const inputNoDash = normalizedFrom.replace(/-/g, '');
        
        return stopLower.includes(normalizedFrom) || 
               stopNoDash.includes(inputNoDash);
      }).slice(0, 8); // Increased from 5 to 8 to show more results
      
      setFromSuggestions(suggestions);
    } else {
      // Use pre-generated random suggestions when field is empty
      setFromSuggestions(randomFromSuggestions);
    }
  }, [from, allStops, randomFromSuggestions]);

  // Handle to suggestions whenever allStops changes (to pick up new routes)
  useEffect(() => {
    if (to && allStops && allStops.length > 0) {
      const normalizedTo = to.toLowerCase();
      const suggestions = allStops.filter(stop => {
        const stopLower = stop.toLowerCase();
        // Handle dash variations (e.g., "G-9" matches "G9" and vice versa)
        const stopNoDash = stopLower.replace(/-/g, '');
        const inputNoDash = normalizedTo.replace(/-/g, '');
        
        return stopLower.includes(normalizedTo) || 
               stopNoDash.includes(inputNoDash);
      }).slice(0, 8); // Increased from 5 to 8 to show more results
      
      setToSuggestions(suggestions);
    } else {
      // Use pre-generated random suggestions when field is empty
      setToSuggestions(randomToSuggestions);
    }
  }, [to, allStops, randomToSuggestions]);

  const handleFromFocus = () => {
    setShowFromSuggestions(true);
  };

  const handleToFocus = () => {
    setShowToSuggestions(true);
  };

  const handleSearch = () => {
    if (!from || !to) return;
    
    setLoading(true);
    setHasSearched(true);
    
    // Add to recent searches
    addRecentSearch(from, to);
    
    // Simulate network delay
    setTimeout(() => {
      // First try to find regular routes
      let allRoutes = findAllRoutes(from, to);
      
      // If no standard routes found and advanced routing is enabled, try walking transfers
      if (useAdvancedRouting && (!allRoutes || allRoutes.length === 0)) {
        console.log("No standard routes found, trying advanced routing with walking transfers...");
        
        // First check for direct routes after walking (walk + one bus)
        let walkingTransferRoutes = findPimsWalkingTransferRoutes(from, to, busRoutes);
        
        if (!walkingTransferRoutes || walkingTransferRoutes.length === 0) {
          console.log("No direct walking transfer routes found, checking for connections...");
          
          // If no direct walking routes found, try to find connecting routes 
          // (walk + bus + bus connections)
          const connectingRoutesRaw = findConnectingRoutesAfterWalking(from, to, busRoutes);
          
          if (connectingRoutesRaw.length > 0) {
            console.log("Found connecting routes via walking transfer:", connectingRoutesRaw);
            // Extract the ready-to-use route objects
            const readyConnectingRoutes = connectingRoutesRaw.filter(r => 
              r.routes && Array.isArray(r.routes) && r.routes.length > 0
            );
            
            if (readyConnectingRoutes.length > 0) {
              walkingTransferRoutes = readyConnectingRoutes;
            }
          }
        }
        
        if (walkingTransferRoutes && walkingTransferRoutes.length > 0) {
          console.log("Found walking transfer routes:", walkingTransferRoutes);
          allRoutes = walkingTransferRoutes;
        }
      }
      
      // Show up to 5 routes
      const filteredRoutes = allRoutes && allRoutes.length > 5 
        ? allRoutes.slice(0, 5) // Show top 5 routes
        : allRoutes || [];
      
      if (filteredRoutes.length > 0) {
        setSearchResults(filteredRoutes);
      } else {
        setSearchResults([{ noRoute: true }]);
      }
      
      setLoading(false);
      
      // Scroll to result
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }, 1000);
  };
  
  const handleAddToFavorites = () => {
    if (from && to) {
      addFavoriteRoute(from, to);
      toast({
        title: "Route added to favorites",
        description: `${from} to ${to} has been saved to your favorites`,
      });
    }
  };
  
  const isAlreadyFavorite = favoriteRoutes && favoriteRoutes.some(
    route => route.from === from && route.to === to
  );

  // Get routes that pass through a stop
  const getRoutesForSuggestion = (stop: string) => {
    const routes = getRoutesForStop(stop);
    return routes.slice(0, 3); // Limit to 3 routes for display
  };

  const toggleAdvancedRouting = () => {
    setUseAdvancedRouting(!useAdvancedRouting);
    toast({
      title: useAdvancedRouting ? "Advanced routing disabled" : "Advanced routing enabled",
      description: useAdvancedRouting ? 
        "Only direct routes will be shown" : 
        "Multi-line journeys with walking transfers will be calculated",
      variant: "default"
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <div className="search-container bg-gradient-to-r from-cyan-50 to-blue-50 animate-fade-in shadow-lg rounded-2xl p-6 border border-blue-100">
        <h2 className="text-2xl font-semibold text-bus-dark mb-6 text-center bg-clip-text text-transparent bg-gradient-to-r from-bus-primary to-bus-accent">
          Find Your Route
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
          <div className="relative col-span-2 group" ref={fromRef}>
            <label 
              htmlFor="from" 
              className="block text-sm font-medium text-gray-700 mb-1 transition-all duration-300 group-hover:text-bus-primary"
            >
              From
            </label>
            <div className="relative">
              <Input
                id="from"
                type="text"
                value={from}
                onChange={e => setFrom(e.target.value)}
                onFocus={handleFromFocus}
                placeholder="Enter starting point"
                className="w-full transition-all duration-300 bg-white bg-opacity-70 backdrop-blur-sm border-gray-300 focus:border-bus-primary focus:ring focus:ring-bus-primary focus:ring-opacity-50 hover:border-bus-light rounded-lg"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <div className="h-1.5 w-1.5 rounded-full bg-bus-primary animate-ping"></div>
              </div>
            </div>
            {showFromSuggestions && fromSuggestions && fromSuggestions.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-lg border border-gray-200 max-h-80 overflow-auto animate-fade-in">
                {fromSuggestions.map((suggestion, index) => {
                  const routes = getRoutesForSuggestion(suggestion);
                  return (
                    <div 
                      key={index}
                      className="hover:bg-blue-50 cursor-pointer transition-colors duration-200"
                      onClick={() => {
                        setFrom(suggestion);
                        setShowFromSuggestions(false);
                      }}
                    >
                      <div className="px-4 py-2 text-sm">
                        <div className="font-medium text-gray-800">{suggestion}</div>
                        {routes.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {routes.map((route, i) => (
                              <div 
                                key={i} 
                                className="text-xs px-2 py-0.5 rounded-full flex items-center gap-1"
                                style={{
                                  backgroundColor: route.color ? `${route.color}15` : '#e5e7eb', 
                                  color: route.color || '#4b5563',
                                  borderColor: route.color
                                }}
                              >
                                <Bus className="h-2.5 w-2.5" />
                                <span>{route.name}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
          <div className="flex justify-center items-center">
            <ArrowRight className="h-6 w-6 text-bus-primary transform hover:scale-110 transition-transform duration-300 animate-pulse" />
          </div>
          
          <div className="relative col-span-2 group" ref={toRef}>
            <label 
              htmlFor="to" 
              className="block text-sm font-medium text-gray-700 mb-1 transition-all duration-300 group-hover:text-bus-primary"
            >
              To
            </label>
            <div className="relative">
              <Input
                id="to"
                type="text"
                value={to}
                onChange={e => setTo(e.target.value)}
                onFocus={handleToFocus}
                placeholder="Enter destination"
                className="w-full transition-all duration-300 bg-white bg-opacity-70 backdrop-blur-sm border-gray-300 focus:border-bus-primary focus:ring focus:ring-bus-primary focus:ring-opacity-50 hover:border-bus-light rounded-lg"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <div className="h-1.5 w-1.5 rounded-full bg-bus-accent animate-ping"></div>
              </div>
            </div>
            {showToSuggestions && toSuggestions && toSuggestions.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-lg border border-gray-200 max-h-80 overflow-auto animate-fade-in">
                {toSuggestions.map((suggestion, index) => {
                  const routes = getRoutesForSuggestion(suggestion);
                  return (
                    <div 
                      key={index}
                      className="hover:bg-blue-50 cursor-pointer transition-colors duration-200"
                      onClick={() => {
                        setTo(suggestion);
                        setShowToSuggestions(false);
                      }}
                    >
                      <div className="px-4 py-2 text-sm">
                        <div className="font-medium text-gray-800">{suggestion}</div>
                        {routes.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {routes.map((route, i) => (
                              <div 
                                key={i} 
                                className="text-xs px-2 py-0.5 rounded-full flex items-center gap-1"
                                style={{
                                  backgroundColor: route.color ? `${route.color}15` : '#e5e7eb',
                                  color: route.color || '#4b5563',
                                  borderColor: route.color
                                }}
                              >
                                <Bus className="h-2.5 w-2.5" />
                                <span>{route.name}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-6 flex flex-col items-center gap-3">
          <div className="flex justify-center gap-3">
            <button
              onClick={handleSearch}
              disabled={!from || !to || loading}
              className="flex items-center gap-2 bg-gradient-to-r from-bus-primary to-bus-accent text-white font-medium py-3 px-8 rounded-full transition-all duration-300 hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none transform hover:-translate-y-1"
            >
              <Search className="h-5 w-5" />
              Find Route
            </button>
            
            <button
              onClick={handleAddToFavorites}
              disabled={!from || !to || isAlreadyFavorite}
              className={`flex items-center gap-2 py-3 px-6 rounded-full transition-all duration-300 hover:scale-105 transform hover:-translate-y-1 ${
                isAlreadyFavorite 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-white border border-bus-light text-bus-primary hover:bg-bus-light hover:text-bus-dark hover:shadow-md'
              }`}
            >
              <Heart className={`h-5 w-5 transition-all duration-300 ${isAlreadyFavorite ? 'fill-bus-light text-bus-light' : ''}`} />
              {isAlreadyFavorite ? 'Favorited' : 'Favorite'}
            </button>
          </div>
          
          <div className="mt-2">
            <button 
              onClick={toggleAdvancedRouting}
              className={`text-xs flex items-center gap-1.5 px-3 py-1 rounded-full transition-all ${
                useAdvancedRouting 
                  ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {useAdvancedRouting ? (
                <>
                  <Route className="h-3.5 w-3.5" />
                  <span>Advanced routing enabled</span>
                </>
              ) : (
                <>
                  <Route className="h-3.5 w-3.5" />
                  <span>Advanced routing disabled</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="relative">
        {loading && <LoadingAnimation />}
      </div>
      
      {hasSearched && !loading && searchResults && searchResults.length > 0 && (
        <div className="mt-8 animate-fade-in" ref={resultRef}>
          <RouteDisplay results={searchResults} from={from} to={to} />
        </div>
      )}
    </div>
  );
};

export default RouteSearch;
