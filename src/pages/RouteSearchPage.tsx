
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RouteSearch from '../components/RouteSearch';
import LoadingAnimation from '../components/LoadingAnimation';
import MobileNavbar from '../components/MobileNavbar';
import { useIsMobile } from '../hooks/use-mobile';
import { Search, PersonStanding, Route } from 'lucide-react';

const RouteSearchPage = () => {
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const isMobile = useIsMobile();

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
    }, 800);
  }, []);

  // Get search params if any
  const searchParams = new URLSearchParams(location.search);
  const fromParam = searchParams.get('from');
  const toParam = searchParams.get('to');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center animated-bg">
        <LoadingAnimation />
      </div>
    );
  }
  
  return (
    <div className="min-h-screen animated-bg">
      <Navbar />
      
      <main className={`container mx-auto px-4 py-4 pb-24 ${isMobile ? 'pt-16' : 'pt-24'}`}>
        {isMobile && (
          <div className="flex justify-center mb-4">
            <div className="p-2 rounded-full bg-bus-primary shadow-md">
              <Search className="h-6 w-6 text-white" />
            </div>
          </div>
        )}
        
        <div className="animate-fade-in">
          <div className="mb-4 flex justify-center items-center gap-2">
            <div className="bg-white bg-opacity-70 px-4 py-2 rounded-full flex items-center space-x-2 shadow-sm">
              <PersonStanding className="h-4 w-4 text-blue-600" />
              <span className="text-sm text-blue-600 font-medium">Walking transfers</span>
            </div>
            <div className="bg-white bg-opacity-70 px-4 py-2 rounded-full flex items-center space-x-2 shadow-sm">
              <Route className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-600 font-medium">Multi-line journeys</span>
            </div>
          </div>
          <RouteSearch initialFrom={fromParam || ''} initialTo={toParam || ''} />
        </div>
      </main>
      
      <MobileNavbar />
    </div>
  );
};

export default RouteSearchPage;
