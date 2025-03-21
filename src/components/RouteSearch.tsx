
import React, { useState, useEffect, useRef } from 'react';
import { Search, ArrowRight, Heart, Star } from 'lucide-react';
import { useBus } from '../context/BusContext';
import RouteDisplay from './RouteDisplay';
import LoadingAnimation from './LoadingAnimation';
import { toast } from "../components/ui/use-toast";
import { Input } from "./ui/input";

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
  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Extract all unique stops from all routes
  const allStops = [...new Set(busRoutes.flatMap(route => route.stops))];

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

  // Improved suggestion logic to handle with/without dashes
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
      }).slice(0, 5); // Limit to 5 suggestions
      
      setFromSuggestions(suggestions);
    } else {
      setFromSuggestions([]);
    }
  }, [from, allStops]);

  // Similarly improved for destination suggestions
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
      }).slice(0, 5); // Limit to 5 suggestions
      
      setToSuggestions(suggestions);
    } else {
      setToSuggestions([]);
    }
  }, [to, allStops]);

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
      
      // Filter to show only the most relevant 2 routes (if there are more)
      const filteredRoutes = allRoutes.length > 2 
        ? allRoutes.slice(0, 2) // Just take the top 2 (already sorted by stops)
        : allRoutes;
      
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
  
  const isAlreadyFavorite = favoriteRoutes.some(
    route => route.from === from && route.to === to
  );

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <div className="search-container bg-gradient-to-r from-cyan-50 to-blue-50 animate-fade-in">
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
            <Input
              id="from"
              type="text"
              value={from}
              onChange={e => setFrom(e.target.value)}
              onFocus={() => setShowFromSuggestions(true)}
              placeholder="Enter starting point"
              className="w-full transition-all duration-300 border-gray-300 focus:border-bus-primary focus:ring-bus-primary hover:border-bus-light"
            />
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
            <ArrowRight className="h-6 w-6 text-bus-primary transform hover:scale-110 transition-transform duration-300" />
          </div>
          
          <div className="relative col-span-2 group" ref={toRef}>
            <label 
              htmlFor="to" 
              className="block text-sm font-medium text-gray-700 mb-1 transition-all duration-300 group-hover:text-bus-primary"
            >
              To
            </label>
            <Input
              id="to"
              type="text"
              value={to}
              onChange={e => setTo(e.target.value)}
              onFocus={() => setShowToSuggestions(true)}
              placeholder="Enter destination"
              className="w-full transition-all duration-300 border-gray-300 focus:border-bus-primary focus:ring-bus-primary hover:border-bus-light"
            />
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
        
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={handleSearch}
            disabled={!from || !to || loading}
            className="flex items-center gap-2 bg-gradient-to-r from-bus-primary to-bus-accent text-white font-medium py-2 px-6 rounded-lg transition-all duration-300 hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none"
          >
            <Search className="h-5 w-5" />
            Find Route
          </button>
          
          <button
            onClick={handleAddToFavorites}
            disabled={!from || !to || isAlreadyFavorite}
            className={`flex items-center gap-2 py-2 px-4 rounded-lg transition-all duration-300 hover:scale-105 ${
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
        <div className="mt-8 animate-fade-in" ref={resultRef}>
          <RouteDisplay results={searchResults} from={from} to={to} />
        </div>
      )}
    </div>
  );
};

export default RouteSearch;
