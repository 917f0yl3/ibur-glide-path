
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import LiveUpdates from '../components/LiveUpdates';
import LoadingAnimation from '../components/LoadingAnimation';
import { useIsMobile } from '../hooks/use-mobile';
import { Bus } from 'lucide-react';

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
    <div className="min-h-screen animated-bg relative">
      <Navbar />
      
      <main className={`container mx-auto px-4 py-8 ${isMobile ? 'pt-20' : 'pt-28'}`}>
        <div className="animate-fade-in relative">
          <div className="absolute top-0 left-0 w-full overflow-hidden pointer-events-none">
            <div className="animate-bus-slow-move absolute top-0 left-0 w-full">
              <Bus 
                className="text-bus-primary opacity-20 h-20 w-20 animate-bounce-gentle" 
                style={{
                  transform: 'translateX(-100%)',
                  transition: 'transform 15s linear infinite',
                }}
              />
            </div>
          </div>
          <LiveUpdates />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
