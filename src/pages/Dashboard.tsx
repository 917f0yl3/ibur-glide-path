
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import LiveUpdates from '../components/LiveUpdates';
import LoadingAnimation from '../components/LoadingAnimation';
import { useIsMobile } from '../hooks/use-mobile';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();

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
      
      <main className={`container mx-auto px-4 py-8 ${isMobile ? 'pt-20' : 'pt-28'}`}>
        <div className="animate-fade-in">
          <LiveUpdates />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
