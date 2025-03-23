
import React, { useState, useEffect, useRef } from 'react';
import { Search, BusFront, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { useBus } from '../context/BusContext';
import BusRouteTree from './BusRouteTree';
import LoadingAnimation from './LoadingAnimation';
import { Input } from './ui/input';

const SingleBusSearch: React.FC = () => {
  const { busRoutes, loading, setLoading } = useBus();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredRoutes, setFilteredRoutes] = useState(busRoutes);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [showAllRoutes, setShowAllRoutes] = useState(false);
  const routeDetailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchTerm) {
      const filtered = busRoutes.filter(route => 
        route.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        route.stops.some(stop => stop.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredRoutes(filtered);
      setShowAllRoutes(true); // Always show all when searching
    } else {
      setFilteredRoutes(busRoutes);
      setShowAllRoutes(false); // Reset to only showing 3 when search is cleared
    }
  }, [searchTerm, busRoutes]);

  // Fixed the type signature to handle mouse events correctly
  const handleRouteSelect = (routeId: string) => {
    setLoading(true);
    setSelectedRoute(routeId);
    
    // Simulate loading delay
    setTimeout(() => {
      setLoading(false);
      // Scroll to top of page after selection
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 800);
  };

  // Get the limited display routes - show exactly 3
  const displayRoutes = showAllRoutes 
    ? filteredRoutes 
    : (searchTerm ? filteredRoutes : filteredRoutes.slice(0, 3));
  
  // Check if there are more routes to show
  const hasMoreRoutes = !showAllRoutes && filteredRoutes.length > 3 && !searchTerm;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-24 mt-20">
      {selectedRoute && !loading && (
        <div className="mb-8 animate-fade-in" ref={routeDetailRef}>
          <BusRouteTree routeId={selectedRoute} />
        </div>
      )}

      <div className="search-container bg-gradient-to-r from-blue-50 to-sky-50 animate-fade-in">
        <h2 className="text-2xl font-semibold text-bus-dark mb-6 text-center bg-clip-text text-transparent bg-gradient-to-r from-bus-primary to-bus-accent">
          Explore Bus Routes
        </h2>
        
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by bus number or stop name..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border-gray-300 focus:ring-2 focus:ring-bus-primary focus:border-transparent hover:border-bus-light transition-all duration-300 shadow-sm"
          />
        </div>
        
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          {displayRoutes.slice(0, 3).map((route) => (
            <button
              key={route.id}
              onClick={() => handleRouteSelect(route.id)}
              className={`p-4 rounded-xl transition-all duration-300 transform hover:scale-105 flex flex-col items-center justify-center ${
                selectedRoute === route.id
                  ? 'bg-gradient-to-r from-bus-primary to-bus-accent text-white shadow-lg'
                  : 'bg-white hover:bg-blue-50 text-gray-800 border border-gray-200 hover:shadow-lg'
              } w-28 h-28 group`}
            >
              <div className={`p-2 rounded-full ${selectedRoute === route.id ? 'bg-white/20' : 'bg-bus-light/20'} mb-2 group-hover:scale-110 transition-transform duration-300`}>
                <BusFront className={`h-6 w-6 ${selectedRoute === route.id ? 'text-white' : 'text-bus-primary'}`} />
              </div>
              <span className={`text-sm font-medium ${selectedRoute === route.id ? 'text-white' : ''}`}>{route.name}</span>
            </button>
          ))}
          
          {hasMoreRoutes && (
            <button
              onClick={() => setShowAllRoutes(true)}
              className="p-4 rounded-xl transition-all duration-300 bg-blue-50 hover:bg-blue-100 text-bus-primary border border-blue-100 flex flex-col items-center justify-center hover:shadow-lg w-28 h-28 group"
            >
              <div className="p-2 rounded-full bg-white mb-2 group-hover:scale-110 transition-transform duration-300">
                <Plus className="h-6 w-6 text-bus-primary" />
              </div>
              <span className="text-sm font-medium">Show All</span>
            </button>
          )}
        </div>
          
        {showAllRoutes && filteredRoutes.length > 3 && !searchTerm && (
          <div className="mt-6 text-center">
            <button
              onClick={() => setShowAllRoutes(false)}
              className="px-5 py-2.5 rounded-full transition-all duration-300 bg-white hover:bg-blue-50 text-bus-primary border border-blue-100 flex items-center justify-center hover:shadow-md mx-auto"
            >
              <ChevronUp className="h-5 w-5 mr-1" />
              <span className="text-sm font-medium">Show Less</span>
            </button>
          </div>
        )}
        
        {filteredRoutes.length === 0 && (
          <div className="text-center py-8 text-gray-500 animate-fade-in">
            No routes found matching "{searchTerm}"
          </div>
        )}
      </div>

      <div className="relative">
        {loading && <LoadingAnimation />}
      </div>
    </div>
  );
};

export default SingleBusSearch;
