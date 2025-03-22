
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import FeedbackForm from '../components/FeedbackForm';
import LoadingAnimation from '../components/LoadingAnimation';
import MobileNavbar from '../components/MobileNavbar';
import { useIsMobile } from '../hooks/use-mobile';

const FeedbackPage = () => {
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
      
      <main className={`container mx-auto px-4 py-8 pb-32 ${isMobile ? 'mt-4' : 'mt-12'}`}>
        <div className="animate-fade-in">
          <FeedbackForm />
        </div>
      </main>
      
      <MobileNavbar />
    </div>
  );
};

export default FeedbackPage;
