
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RouteSearch from '../components/RouteSearch';
import LoadingAnimation from '../components/LoadingAnimation';
import MobileNavbar from '../components/MobileNavbar';
import { useIsMobile } from '../hooks/use-mobile';
import { Search, PersonStanding, Route } from 'lucide-react';
import { useBus } from '../context/BusContext';
import { getWalkingTransfer } from '../utils/walkingUtils';

const RouteSearchPage = () => {
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const isMobile = useIsMobile();
  const { busRoutes } = useBus();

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

  // Check for special PIMS walking transfer
  const hasPimsTransfer = fromParam && toParam && (
    (fromParam === 'PIMS Hospital' && toParam !== 'PIMS Metro Station') || 
    (fromParam === 'PIMS Metro Station' && toParam !== 'PIMS Hospital')
  );

  // Check walking transfers for PIMS specifically
  const pimsWalkingTransfer = fromParam && (
    fromParam === 'PIMS Hospital' ? getWalkingTransfer('PIMS Hospital', 'PIMS Metro Station') :
    fromParam === 'PIMS Metro Station' ? getWalkingTransfer('PIMS Metro Station', 'PIMS Hospital') : 
    null
  );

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
            {hasPimsTransfer && pimsWalkingTransfer?.required && (
              <div className="bg-blue-100 px-4 py-2 rounded-full flex items-center space-x-2 shadow-sm border border-blue-200">
                <PersonStanding className="h-4 w-4 text-blue-600" />
                <span className="text-sm text-blue-600 font-medium">
                  Walking transfer available: {pimsWalkingTransfer.time} min ({pimsWalkingTransfer.distance}m)
                </span>
              </div>
            )}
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
