
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import SingleBusSearch from '../components/SingleBusSearch';
import LoadingAnimation from '../components/LoadingAnimation';
import MobileNavbar from '../components/MobileNavbar';
import { useIsMobile } from '../hooks/use-mobile';
import { useLanguage } from '../context/LanguageContext';
import { Bus } from 'lucide-react';
import { useBus } from '../context/BusContext';

const SingleBusRoutePage = () => {
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();
  const { busRoutes } = useBus();
  const { t } = useLanguage();
  const [visitorLocation, setVisitorLocation] = useState<string | null>(null);
  const [activeVisitors, setActiveVisitors] = useState<Array<{id: string; location: string; lastActive: string}>>([]);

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
        
        // Update active visitors
        generateActiveVisitorsData();
        
        console.log('Visit recorded:', visitorData);
      } catch (error) {
        console.error('Failed to record visitor data:', error);
      }
    };
    
    recordVisit();

    // Update active visitors periodically
    const interval = setInterval(() => {
      generateActiveVisitorsData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const generateActiveVisitorsData = () => {
    const timestamp = new Date().getTime();
    
    const allVisits = JSON.parse(localStorage.getItem('busApp_visits') || '[]');
    const activeSessions = JSON.parse(sessionStorage.getItem('activeSessions') || '[]');
    
    const activeVisitorsList = activeSessions.map((session: {id: string, timestamp: number}) => {
      const visitData = allVisits
        .slice()
        .reverse()
        .find((visit: any) => visit.location);
      
      return {
        id: session.id,
        location: visitData?.location || 'Unknown',
        lastActive: new Date(session.timestamp).toLocaleTimeString()
      };
    });
    
    if (activeVisitorsList.length < 3) {
      const demoLocations = [
        'IP: 192.168.1.1',
        'Browser locale: en-US',
        'IP: 172.16.254.1',
        'Browser locale: fr-FR',
        'IP: 10.0.0.1'
      ];
      
      const additionalCount = Math.min(3, 5 - activeVisitorsList.length);
      
      for (let i = 0; i < additionalCount; i++) {
        activeVisitorsList.push({
          id: `demo_${i}`,
          location: demoLocations[Math.floor(Math.random() * demoLocations.length)],
          lastActive: new Date(Date.now() - Math.random() * 300000).toLocaleTimeString()
        });
      }
    }
    
    setActiveVisitors(activeVisitorsList);
  };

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
