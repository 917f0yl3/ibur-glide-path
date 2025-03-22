import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useBus } from '../context/BusContext';

interface RouteSearchProps {
  initialFrom?: string;
  initialTo?: string;
}

const RouteSearch = ({ initialFrom = '', initialTo = '' }: RouteSearchProps) => {
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [loading, setLoading] = useState(false);
  const { addRecentSearch } = useBus();
  const navigate = useNavigate();

  const handleSearch = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      addRecentSearch(from, to);
      navigate(`/route-search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-container">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Find Your Route</h2>
      
      <div className="mb-8">
        <div className="mb-4">
          <label htmlFor="from" className="block text-gray-700 mb-2 font-medium">From</label>
          <input
            id="from"
            type="text"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-bus-primary focus:border-transparent transition-all"
            placeholder="Enter starting location"
          />
        </div>
        
        <div className="mb-6">
          <label htmlFor="to" className="block text-gray-700 mb-2 font-medium">To</label>
          <input
            id="to"
            type="text"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-bus-primary focus:border-transparent transition-all"
            placeholder="Enter destination"
          />
        </div>
        
        <button
          onClick={handleSearch}
          disabled={loading || !from || !to}
          className="w-full py-3 px-4 bg-bus-primary text-white rounded-lg flex items-center justify-center hover:bg-bus-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="inline-flex items-center">
            {loading ? 'Searching...' : 'Find Route'} {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
          </span>
        </button>
      </div>
      
      {/* Results Display Section (Can be expanded in the future) */}
    </div>
  );
};

export default RouteSearch;
