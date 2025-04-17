
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import MobileNavbar from '../components/MobileNavbar';
import { useIsMobile } from '../hooks/use-mobile';
import MapView from '../components/MapView';
import LoadingAnimation from '../components/LoadingAnimation';
import { Map } from 'lucide-react';

const GeoViewPage = () => {
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
    }, 800);
  }, []);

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
              <Map className="h-6 w-6 text-white" />
            </div>
          </div>
        )}
        
        <div className="animate-fade-in">
          <h1 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-100">
            Geographical Route View
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            View all bus routes and stops on the map. Routes are colored according to their line colors.
          </p>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-1 md:p-2 overflow-hidden h-[70vh] md:h-[75vh]">
            <MapView />
          </div>
        </div>
      </main>
      
      <MobileNavbar />
    </div>
  );
};

export default GeoViewPage;
