
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import LiveUpdates from '../components/LiveUpdates';
import LoadingAnimation from '../components/LoadingAnimation';
import { useIsMobile } from '../hooks/use-mobile';
import { BusFront } from 'lucide-react';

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
          {/* Moving bus animation */}
          <div className="relative overflow-hidden mb-6 h-24 rounded-xl bg-gradient-to-r from-blue-50 to-sky-50 border border-blue-100">
            <div className="moving-bus-container">
              <div className="moving-bus">
                <BusFront size={32} className="text-bus-primary" />
              </div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <h1 className="text-2xl font-bold text-bus-dark text-center">Welcome to Islamabad Bus Routes</h1>
            </div>
          </div>
          
          <LiveUpdates />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
