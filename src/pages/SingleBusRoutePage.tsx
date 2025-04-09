
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import SingleBusSearch from '../components/SingleBusSearch';
import LoadingAnimation from '../components/LoadingAnimation';
import MobileNavbar from '../components/MobileNavbar';
import { useIsMobile } from '../hooks/use-mobile';
import { Bus } from 'lucide-react';
import { useBus } from '../context/BusContext';
import { useToast } from '../components/ui/use-toast';

const SingleBusRoutePage = () => {
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();
  const { busRoutes } = useBus();
  const { toast } = useToast();
  const [visitorLocation, setVisitorLocation] = useState<string | null>(null);

  // Record visitor data
  useEffect(() => {
    // Get visitor location information
    const recordVisit = async () => {
      try {
        // Use a more reliable way to get location info that works in all environments
        let locationInfo = "Unknown";
        
        try {
          // Try IP geolocation via a more reliable service
          const response = await fetch('https://api.ipify.org?format=json');
          const data = await response.json();
          locationInfo = `IP: ${data.ip}`;
        } catch (ipError) {
          console.log('IP lookup failed, using fallback');
          // Fallback to browser's navigator.language if available
          if (navigator.language) {
            locationInfo = `Browser locale: ${navigator.language}`;
          }
        }
        
        // Store visitor data in localStorage for demonstration purposes
        const visitorData = {
          page: 'single-bus',
          timestamp: new Date().toISOString(),
          location: locationInfo
        };
        
        // Set visitor location for display
        setVisitorLocation(locationInfo);
        
        // Store visitor data
        const existingVisits = JSON.parse(localStorage.getItem('busApp_visits') || '[]');
        existingVisits.push(visitorData);
        localStorage.setItem('busApp_visits', JSON.stringify(existingVisits));
        
        // Show toast notification for visitor tracking
        toast({
          title: "Location detected",
          description: `Your visit from ${locationInfo} has been recorded`,
          variant: "default",
        });
        
        console.log('Visit recorded:', visitorData);
      } catch (error) {
        console.error('Failed to record visitor data:', error);
      }
    };
    
    recordVisit();
  }, [toast]);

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
