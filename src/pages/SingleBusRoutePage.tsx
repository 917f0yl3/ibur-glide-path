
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

  // Record visitor data
  useEffect(() => {
    // Get visitor location information
    const recordVisit = async () => {
      try {
        // Simple IP geolocation tracking (this would normally go through a backend)
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        
        // Store visitor data in localStorage for demonstration purposes
        // In a real app, this would be sent to backend API
        const visitorData = {
          page: 'single-bus',
          timestamp: new Date().toISOString(),
          ip: data.ip,
          city: data.city || 'Unknown',
          region: data.region || 'Unknown',
          country: data.country_name || 'Unknown'
        };
        
        // Store visitor data
        const existingVisits = JSON.parse(localStorage.getItem('busApp_visits') || '[]');
        existingVisits.push(visitorData);
        localStorage.setItem('busApp_visits', JSON.stringify(existingVisits));
        
        console.log('Visit recorded:', visitorData);
      } catch (error) {
        console.error('Failed to record visitor data:', error);
      }
    };
    
    recordVisit();
  }, []);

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
