
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import SingleBusSearch from '../components/SingleBusSearch';
import LoadingAnimation from '../components/LoadingAnimation';
import MobileNavbar from '../components/MobileNavbar';
import { useIsMobile } from '../hooks/use-mobile';
import { Bus } from 'lucide-react';
import { useBus } from '../context/BusContext';

const SingleBusRoutePage = () => {
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();
  const { busRoutes } = useBus();

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
    }, 800);
  }, []);

  if (loading) {
    return <LoadingAnimation />;
  }
  
  return (
    <div className="min-h-screen animated-bg">
      <Navbar />
      
      <main className={`container mx-auto px-1 md:px-4 py-4 pb-24 ${isMobile ? 'pt-16' : 'pt-24'}`}>
        {isMobile && (
          <div className="flex justify-center mb-4">
            <div className="p-2 rounded-full bg-bus-primary shadow-md">
              <Bus className="h-6 w-6 text-white" />
            </div>
          </div>
        )}
        
        <div className="animate-fade-in">
          <SingleBusSearch />
        </div>
      </main>
      
      <MobileNavbar />
    </div>
  );
};

export default SingleBusRoutePage;
