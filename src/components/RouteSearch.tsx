
import React, { useState, useEffect, useRef } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { useBus } from '../context/BusContext';
import RouteDisplay from './RouteDisplay';
import LoadingAnimation from './LoadingAnimation';

const RouteSearch: React.FC = () => {
  const { busRoutes, findDirectRoute, findConnectingRoutes, loading, setLoading } = useBus();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [fromSuggestions, setFromSuggestions] = useState<string[]>([]);
  const [toSuggestions, setToSuggestions] = useState<string[]>([]);
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);
  const [searchResult, setSearchResult] = useState<any>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);

  // Extract all unique stops from all routes
  const allStops = [...new Set(busRoutes.flatMap(route => route.stops))];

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

  useEffect(() => {
    if (from) {
      const suggestions = allStops.filter(stop => 
        stop.toLowerCase().includes(from.toLowerCase())
      );
      setFromSuggestions(suggestions);
    } else {
      setFromSuggestions([]);
    }
  }, [from, allStops]);

  useEffect(() => {
    if (to) {
      const suggestions = allStops.filter(stop => 
        stop.toLowerCase().includes(to.toLowerCase())
      );
      setToSuggestions(suggestions);
    } else {
      setToSuggestions([]);
    }
  }, [to, allStops]);

  const handleSearch = () => {
    if (!from || !to) return;
    
    setLoading(true);
    setHasSearched(true);
    
    // Simulate network delay
    setTimeout(() => {
      // Try to find direct route
      const directRoute = findDirectRoute(from, to);
      
      if (directRoute) {
        setSearchResult(directRoute);
      } else {
        // Try to find connecting routes
        const connectingRoutes = findConnectingRoutes(from, to);
        
        if (connectingRoutes) {
          setSearchResult(connectingRoutes);
        } else {
          setSearchResult({ noRoute: true });
        }
      }
      
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <div className="search-container">
        <h2 className="text-2xl font-semibold text-bus-dark mb-6 text-center">
          Find Your Route
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
          <div className="relative col-span-2" ref={fromRef}>
            <label 
              htmlFor="from" 
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              From
            </label>
            <input
              id="from"
              type="text"
              value={from}
              onChange={e => setFrom(e.target.value)}
              onFocus={() => setShowFromSuggestions(true)}
              placeholder="Enter starting point"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary"
            />
            {showFromSuggestions && fromSuggestions.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-lg border border-gray-200 max-h-60 overflow-auto">
                {fromSuggestions.map((suggestion, index) => (
                  <div 
                    key={index}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm"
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
            <ArrowRight className="h-6 w-6 text-bus-primary" />
          </div>
          
          <div className="relative col-span-2" ref={toRef}>
            <label 
              htmlFor="to" 
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              To
            </label>
            <input
              id="to"
              type="text"
              value={to}
              onChange={e => setTo(e.target.value)}
              onFocus={() => setShowToSuggestions(true)}
              placeholder="Enter destination"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary"
            />
            {showToSuggestions && toSuggestions.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-lg border border-gray-200 max-h-60 overflow-auto">
                {toSuggestions.map((suggestion, index) => (
                  <div 
                    key={index}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm"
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
        
        <div className="mt-6 flex justify-center">
          <button
            onClick={handleSearch}
            disabled={!from || !to || loading}
            className="flex items-center gap-2 bg-bus-primary hover:bg-bus-accent text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200 disabled:opacity-50"
          >
            <Search className="h-5 w-5" />
            Find Route
          </button>
        </div>
      </div>

      {loading && <LoadingAnimation />}
      
      {hasSearched && !loading && searchResult && (
        <div className="mt-8 animate-fade-in">
          <RouteDisplay result={searchResult} from={from} to={to} />
        </div>
      )}
    </div>
  );
};

export default RouteSearch;
