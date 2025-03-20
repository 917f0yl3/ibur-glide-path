
import React, { useState, useEffect, useRef } from 'react';
import { Search, BusFront } from 'lucide-react';
import { useBus } from '../context/BusContext';
import BusRouteTree from './BusRouteTree';
import LoadingAnimation from './LoadingAnimation';

const SingleBusSearch: React.FC = () => {
  const { busRoutes, loading, setLoading } = useBus();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredRoutes, setFilteredRoutes] = useState(busRoutes);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const routeDetailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchTerm) {
      const filtered = busRoutes.filter(route => 
        route.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        route.stops.some(stop => stop.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredRoutes(filtered);
    } else {
      setFilteredRoutes(busRoutes);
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

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      {selectedRoute && !loading && (
        <div className="mb-8 animate-fade-in" ref={routeDetailRef}>
          <BusRouteTree routeId={selectedRoute} />
        </div>
      )}

      <div className="search-container">
        <h2 className="text-2xl font-semibold text-bus-dark mb-6 text-center">
          Explore Bus Routes
        </h2>
        
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by bus number or stop name..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary"
          />
        </div>
        
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {filteredRoutes.map((route) => (
            <button
              key={route.id}
              onClick={() => handleRouteSelect(route.id)}
              className={`p-3 rounded-lg transition-all duration-200 flex flex-col items-center justify-center ${
                selectedRoute === route.id
                  ? 'bg-bus-primary text-white'
                  : 'bg-white hover:bg-gray-100 text-gray-800 border border-gray-200'
              }`}
            >
              <BusFront className={`h-6 w-6 ${selectedRoute === route.id ? 'text-white' : 'text-bus-primary'}`} />
              <span className="mt-1 text-sm font-medium">{route.name}</span>
            </button>
          ))}
          
          {filteredRoutes.length === 0 && (
            <div className="col-span-full text-center py-8 text-gray-500">
              No routes found matching "{searchTerm}"
            </div>
          )}
        </div>
      </div>

      <div className="relative">
        {loading && <LoadingAnimation />}
      </div>
    </div>
  );
};

export default SingleBusSearch;
