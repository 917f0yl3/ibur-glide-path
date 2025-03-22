import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useBus } from '../context/BusContext';

interface SingleBusSearchProps {
  onSearch?: (busNumber: string) => void;
}

const SingleBusSearch = () => {
  const [busNumber, setBusNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const { busRoutes } = useBus();

  const popularRoutes = ['27', '44', '120', '300', '747'];

  const handleSearch = async (route?: string) => {
    setLoading(true);
    try {
      // Simulate search delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // If a specific route is passed, use it. Otherwise, use the busNumber state.
      const searchTerm = route || busNumber;

      // You can perform your search logic here using the searchTerm
      console.log('Searching for bus route:', searchTerm);
      
      // Example: Find the route in busRoutes
      const foundRoute = busRoutes.find(busRoute => 
        busRoute.name.toLowerCase().includes(searchTerm.toLowerCase())
      );

      if (foundRoute) {
        console.log('Route found:', foundRoute);
        // Handle the found route (e.g., display details, navigate, etc.)
      } else {
        console.log('Route not found.');
        // Handle the case where the route is not found (e.g., display a message)
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-container">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Bus Route Finder</h2>
      
      <div className="mb-6">
        <label htmlFor="busRoute" className="block text-gray-700 mb-2 font-medium">Bus Number/Route</label>
        <div className="flex space-x-2">
          <input
            id="busRoute"
            type="text"
            value={busNumber}
            onChange={(e) => setBusNumber(e.target.value)}
            className="flex-1 p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-bus-primary focus:border-transparent transition-all"
            placeholder="Enter bus number or name"
          />
          <button
            onClick={handleSearch}
            disabled={loading || !busNumber.trim()}
            className="bg-bus-primary text-white rounded-lg px-4 flex items-center justify-center hover:bg-bus-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <span className="inline-flex items-center">
              {loading ? 'Searching...' : 'Find'} {!loading && <Search className="ml-2 h-4 w-4" />}
            </span>
          </button>
        </div>
      </div>
      
      <div className="mb-4">
        <h3 className="text-lg font-medium text-gray-800 mb-3">Popular Bus Routes</h3>
        <div className="flex flex-wrap gap-2">
          {popularRoutes.map(route => (
            <button
              key={route}
              onClick={() => {
                setBusNumber(route);
                handleSearch(route);
              }}
              className="px-3 py-1.5 bg-white rounded-lg text-sm font-medium text-bus-primary border border-bus-light hover:shadow-md transition-all flex items-center hover:scale-105"
            >
              <span className="inline-flex items-center">{route}</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* Results Display Section */}
      {loading && (
        <div className="text-center">
          <p>Loading bus routes...</p>
        </div>
      )}
    </div>
  );
};

export default SingleBusSearch;
