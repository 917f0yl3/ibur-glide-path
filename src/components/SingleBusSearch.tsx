
import React, { useState, useEffect, useRef } from 'react';
import { Search, BusFront, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { useBus } from '../context/BusContext';
import BusRouteTree from './BusRouteTree';
import LoadingAnimation from './LoadingAnimation';
import { Input } from './ui/input';
import { useTheme } from '../hooks/use-theme';

const SingleBusSearch: React.FC = () => {
  const { busRoutes, loading, setLoading } = useBus();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredRoutes, setFilteredRoutes] = useState(busRoutes);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [showAllRoutes, setShowAllRoutes] = useState(false);
  const routeDetailRef = useRef<HTMLDivElement>(null);
  const { isVersion2 } = useTheme();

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

      <div className={`search-container ${isVersion2 ? 'bg-gradient-to-br from-black/40 to-black/60 border-white/10 shadow-2xl' : 'bg-gradient-to-r from-blue-50 to-sky-50'} animate-fade-in`}>
        <h2 className={`text-2xl font-semibold ${isVersion2 ? 'text-white' : 'text-bus-dark'} mb-6 text-center ${isVersion2 ? '' : 'bg-clip-text text-transparent bg-gradient-to-r from-bus-primary to-bus-accent'}`}>
          {isVersion2 ? (
            <span className="bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light bg-clip-text text-transparent">
              Explore Bus Routes
            </span>
          ) : (
            "Explore Bus Routes"
          )}
        </h2>
        
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className={`h-5 w-5 ${isVersion2 ? 'text-white/50' : 'text-gray-400'}`} />
          </div>
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by bus number or stop name..."
            className={`w-full pl-10 pr-4 py-2 rounded-lg transition-all duration-300 ${
              isVersion2 
                ? 'border-white/20 focus:ring-bus-primary/30 hover:border-bus-accent/30' 
                : 'border-gray-300 focus:ring-2 focus:ring-bus-primary focus:border-transparent hover:border-bus-light'
            } shadow-sm`}
          />
        </div>
        
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          {displayRoutes.slice(0, 3).map((route) => (
            <button
              key={route.id}
              onClick={() => handleRouteSelect(route.id)}
              className={`p-4 rounded-xl transition-all duration-300 transform hover:scale-105 flex flex-col items-center justify-center ${
                selectedRoute === route.id
                  ? isVersion2 
                    ? 'bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light text-white shadow-xl' 
                    : 'bg-gradient-to-r from-bus-primary to-bus-accent text-white shadow-lg'
                  : isVersion2
                    ? 'backdrop-blur-md bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:shadow-xl'
                    : 'bg-white hover:bg-blue-50 text-gray-800 border border-gray-200 hover:shadow-lg'
              } w-28 h-28 group`}
            >
              <div className={`p-2 rounded-full ${
                selectedRoute === route.id 
                  ? isVersion2 ? 'bg-white/30 animate-pulse' : 'bg-white/20' 
                  : isVersion2 ? 'bg-white/10' : 'bg-bus-light/20'
                } mb-2 group-hover:scale-110 transition-transform duration-300`}>
                <BusFront className={`h-6 w-6 ${
                  selectedRoute === route.id 
                    ? 'text-white' 
                    : isVersion2 ? 'text-bus-accent' : 'text-bus-primary'
                }`} />
              </div>
              <span className={`text-sm font-medium ${
                selectedRoute === route.id 
                  ? 'text-white' 
                  : isVersion2 ? 'text-white/90' : ''
              }`}>
                {route.name}
              </span>
            </button>
          ))}
          
          {hasMoreRoutes && (
            <button
              onClick={() => setShowAllRoutes(true)}
              className={`p-4 rounded-xl transition-all duration-300 ${
                isVersion2 
                  ? 'backdrop-blur-md bg-white/5 border border-white/10 text-white hover:bg-white/10'
                  : 'bg-blue-50 hover:bg-blue-100 text-bus-primary border border-blue-100'
                } flex flex-col items-center justify-center hover:shadow-lg w-28 h-28 group`}
            >
              <div className={`p-2 rounded-full ${
                isVersion2 ? 'bg-white/10' : 'bg-white'
                } mb-2 group-hover:scale-110 transition-transform duration-300`}>
                <Plus className={`h-6 w-6 ${isVersion2 ? 'text-bus-accent' : 'text-bus-primary'}`} />
              </div>
              <span className={`text-sm font-medium ${isVersion2 ? 'text-white/90' : ''}`}>Show All</span>
            </button>
          )}
        </div>
          
        {showAllRoutes && filteredRoutes.length > 3 && !searchTerm && (
          <div className="mt-6 text-center">
            <button
              onClick={() => setShowAllRoutes(false)}
              className={`px-5 py-2.5 rounded-full transition-all duration-300 ${
                isVersion2 
                  ? 'backdrop-blur-md bg-white/5 border border-white/10 text-white hover:bg-white/10'
                  : 'bg-white hover:bg-blue-50 text-bus-primary border border-blue-100'
                } flex items-center justify-center hover:shadow-md mx-auto`}
            >
              <ChevronUp className="h-5 w-5 mr-1" />
              <span className="text-sm font-medium">Show Less</span>
            </button>
          </div>
        )}
        
        {filteredRoutes.length === 0 && (
          <div className={`text-center py-8 ${isVersion2 ? 'text-white/70' : 'text-gray-500'} animate-fade-in`}>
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
