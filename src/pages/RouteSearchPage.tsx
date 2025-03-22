
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RouteSearch from '../components/RouteSearch';
import LoadingAnimation from '../components/LoadingAnimation';
import MobileNavbar from '../components/MobileNavbar';
import { useIsMobile } from '../hooks/use-mobile';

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
      
      <main className={`container mx-auto px-4 py-8 pb-32 ${isMobile ? 'mt-2' : 'mt-12'}`}>
        <div className="animate-fade-in">
          <RouteSearch initialFrom={fromParam || ''} initialTo={toParam || ''} />
        </div>
      </main>
      
      <MobileNavbar />
    </div>
  );
};

export default RouteSearchPage;
