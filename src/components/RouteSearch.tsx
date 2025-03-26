
import React, { useState, useEffect, useRef } from 'react';
import { Search, ArrowRight, Heart, Star, MapPin, Clock, Route, CornerDownRight, ChevronRight } from 'lucide-react';
import { useBus } from '../context/BusContext';
import RouteDisplay from './RouteDisplay';
import LoadingAnimation from './LoadingAnimation';
import { toast } from "../components/ui/use-toast";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";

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
  const [showAllResults, setShowAllResults] = useState(false);
  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Extract all unique stops from all routes
  const allStops = [...new Set(busRoutes.flatMap(route => route.stops))];

  // Generate exactly 5 random suggestions
  const getRandomSuggestions = () => {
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

  // Handle from suggestions with dependency array to prevent infinite loop
  useEffect(() => {
    if (from) {
      const normalizedFrom = from.toLowerCase();
      const suggestions = allStops.filter(stop => {
        const stopLower = stop.toLowerCase();
        // Handle dash variations (e.g., "G-9" matches "G9" and vice versa)
        const stopNoDash = stopLower.replace(/-/g, '');
        const inputNoDash = normalizedFrom.replace(/-/g, '');
        
        return stopLower.includes(normalizedFrom) || 
               stopNoDash.includes(inputNoDash);
      }).slice(0, 5); // Limit to exactly 5 suggestions
      
      setFromSuggestions(suggestions);
    } else {
      // Show exactly 5 random suggestions when field is empty
      const randomSuggestions = getRandomSuggestions();
      setFromSuggestions(randomSuggestions);
    }
  }, [from, busRoutes]); // Only depend on from and busRoutes, not allStops

  // Handle to suggestions with proper dependency array
  useEffect(() => {
    if (to) {
      const normalizedTo = to.toLowerCase();
      const suggestions = allStops.filter(stop => {
        const stopLower = stop.toLowerCase();
        // Handle dash variations (e.g., "G-9" matches "G9" and vice versa)
        const stopNoDash = stopLower.replace(/-/g, '');
        const inputNoDash = normalizedTo.replace(/-/g, '');
        
        return stopLower.includes(normalizedTo) || 
               stopNoDash.includes(inputNoDash);
      }).slice(0, 5); // Limit to exactly 5 suggestions
      
      setToSuggestions(suggestions);
    } else {
      // Show exactly 5 random suggestions when field is empty
      const randomSuggestions = getRandomSuggestions();
      setToSuggestions(randomSuggestions);
    }
  }, [to, busRoutes]); // Only depend on to and busRoutes, not allStops

  const handleSearch = () => {
    if (!from || !to) return;
    
    setLoading(true);
    setHasSearched(true);
    
    // Add to recent searches
    addRecentSearch(from, to);
    
    // Simulate network delay
    setTimeout(() => {
      // Find all possible routes
      const allRoutes = findAllRoutes(from, to);
      
      // We'll show all routes now, with option to collapse
      setSearchResults(allRoutes);
      setShowAllResults(false);
      
      if (allRoutes.length > 0) {
        toast({
          title: "Routes found",
          description: `Found ${allRoutes.length} possible routes from ${from} to ${to}`,
        });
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
  
  const isAlreadyFavorite = favoriteRoutes.some(
    route => route.from === from && route.to === to
  );

  // Get a subset of results or all based on showAllResults
  const displayResults = showAllResults || searchResults.length <= 3 
    ? searchResults 
    : searchResults.slice(0, 3);

  return (
    <div className="w-full max-w-4xl mx-auto px-1 sm:px-4">
      <div className="search-container bg-gradient-to-r from-cyan-50 to-blue-50 animate-fade-in shadow-lg rounded-2xl p-4 sm:p-6 border border-blue-100">
        <h2 className="text-2xl font-semibold text-bus-dark mb-4 sm:mb-6 text-center bg-clip-text text-transparent bg-gradient-to-r from-bus-primary to-bus-accent">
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
                onFocus={() => setShowFromSuggestions(true)}
                placeholder="Enter starting point"
                className="w-full transition-all duration-300 bg-white bg-opacity-70 backdrop-blur-sm border-gray-300 focus:border-bus-primary focus:ring focus:ring-bus-primary focus:ring-opacity-50 hover:border-bus-light rounded-lg"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <div className="h-1.5 w-1.5 rounded-full bg-bus-primary animate-ping"></div>
              </div>
            </div>
            {showFromSuggestions && fromSuggestions.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-lg border border-gray-200 max-h-60 overflow-auto animate-fade-in">
                {fromSuggestions.map((suggestion, index) => (
                  <div 
                    key={index}
                    className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-sm transition-colors duration-200"
                    onClick={() => {
                      setFrom(suggestion);
                      setShowFromSuggestions(false);
                    }}
                  >
                    {suggestion}
                  </div>
                ))}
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
                onFocus={() => setShowToSuggestions(true)}
                placeholder="Enter destination"
                className="w-full transition-all duration-300 bg-white bg-opacity-70 backdrop-blur-sm border-gray-300 focus:border-bus-primary focus:ring focus:ring-bus-primary focus:ring-opacity-50 hover:border-bus-light rounded-lg"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <div className="h-1.5 w-1.5 rounded-full bg-bus-accent animate-ping"></div>
              </div>
            </div>
            {showToSuggestions && toSuggestions.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-lg border border-gray-200 max-h-60 overflow-auto animate-fade-in">
                {toSuggestions.map((suggestion, index) => (
                  <div 
                    key={index}
                    className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-sm transition-colors duration-200"
                    onClick={() => {
                      setTo(suggestion);
                      setShowToSuggestions(false);
                    }}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-4 sm:mt-6 flex justify-center gap-3">
          <button
            onClick={handleSearch}
            disabled={!from || !to || loading}
            className="flex items-center gap-2 bg-gradient-to-r from-bus-primary to-bus-accent text-white font-medium py-2 sm:py-3 px-6 sm:px-8 rounded-full transition-all duration-300 hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none transform hover:-translate-y-1"
          >
            <Search className="h-5 w-5" />
            Find Route
          </button>
          
          <button
            onClick={handleAddToFavorites}
            disabled={!from || !to || isAlreadyFavorite}
            className={`flex items-center gap-2 py-2 sm:py-3 px-4 sm:px-6 rounded-full transition-all duration-300 hover:scale-105 transform hover:-translate-y-1 ${
              isAlreadyFavorite 
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                : 'bg-white border border-bus-light text-bus-primary hover:bg-bus-light hover:text-bus-dark hover:shadow-md'
            }`}
          >
            <Heart className={`h-5 w-5 transition-all duration-300 ${isAlreadyFavorite ? 'fill-bus-light text-bus-light' : ''}`} />
            {isAlreadyFavorite ? 'Favorited' : 'Favorite'}
          </button>
        </div>
      </div>

      <div className="relative">
        {loading && <LoadingAnimation />}
      </div>
      
      {hasSearched && !loading && searchResults.length > 0 && (
        <div className="mt-6 sm:mt-8 animate-fade-in" ref={resultRef}>
          <h3 className="text-xl font-semibold mb-4 text-gray-800 flex items-center gap-2">
            <Route className="h-5 w-5 text-bus-primary" />
            Available Routes
            <Badge variant="outline" className="ml-2">
              {searchResults.length} routes found
            </Badge>
          </h3>
          
          {searchResults[0]?.noRoute ? (
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center">
              <div className="mb-4 flex justify-center">
                <div className="p-3 rounded-full bg-red-50">
                  <MapPin className="h-6 w-6 text-red-500" />
                </div>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Routes Found</h3>
              <p className="text-gray-600">
                We couldn't find any bus routes between {from} and {to}.
                <br />
                Please try different locations or check for typos.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayResults.map((route, index) => (
                <div 
                  key={index} 
                  className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-500">Route Option {index + 1}</span>
                          <Badge variant="secondary" className="text-xs">
                            {route.busCount === 1 ? 'Direct' : `${route.busCount} transfers`}
                          </Badge>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mt-1">
                          {from} → {to}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-700">
                          ~{route.stopCount * 3} mins
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {route.segments.map((segment: any, segIndex: number) => (
                        <div key={segIndex} className="flex items-start gap-3">
                          <div className="p-1.5 rounded-full bg-bus-primary/10 mt-0.5">
                            <BusFront className="h-4 w-4 text-bus-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-medium text-gray-800">{segment.busName}</span>
                              <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
                              <span className="text-sm text-gray-600">
                                {segment.stops.length} stops
                              </span>
                            </div>
                            <div className="mt-1 text-sm text-gray-600 flex flex-wrap items-center gap-1">
                              <span>{segment.from}</span>
                              <ChevronRight className="h-3.5 w-3.5 text-gray-400 inline" />
                              <span>{segment.to}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              
              {searchResults.length > 3 && !showAllResults && (
                <button
                  onClick={() => setShowAllResults(true)}
                  className="w-full py-3 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 text-bus-primary font-medium flex items-center justify-center gap-2"
                >
                  <CornerDownRight className="h-4 w-4" />
                  Show {searchResults.length - 3} more routes
                </button>
              )}
              
              {showAllResults && searchResults.length > 3 && (
                <button
                  onClick={() => setShowAllResults(false)}
                  className="w-full py-3 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 text-bus-primary font-medium"
                >
                  Show fewer routes
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RouteSearch;
