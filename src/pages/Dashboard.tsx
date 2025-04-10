
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import LiveUpdates from '../components/LiveUpdates';
import LoadingAnimation from '../components/LoadingAnimation';
import { useIsMobile } from '../hooks/use-mobile';
import { LayoutDashboard } from 'lucide-react';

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
        <div className="glass-container p-6 md:p-8 animate-fade-in shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-full bg-bus-primary/10 flex items-center justify-center">
              <LayoutDashboard className="text-bus-primary h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="glass-card p-5 hover:shadow-md transition-shadow duration-300">
              <h2 className="text-lg font-medium text-gray-700 mb-2">Bus Network</h2>
              <p className="text-gray-600">Monitor and manage the bus network from a central location.</p>
            </div>
            
            <div className="glass-card p-5 hover:shadow-md transition-shadow duration-300">
              <h2 className="text-lg font-medium text-gray-700 mb-2">Route Management</h2>
              <p className="text-gray-600">Track active routes and make real-time adjustments.</p>
            </div>
            
            <div className="glass-card p-5 hover:shadow-md transition-shadow duration-300">
              <h2 className="text-lg font-medium text-gray-700 mb-2">Passenger Updates</h2>
              <p className="text-gray-600">Stay informed with passenger feedback and requirements.</p>
            </div>
          </div>
          
          <div className="mb-8">
            <div className="border-l-4 border-bus-primary pl-4 mb-4">
              <h2 className="text-xl font-semibold text-gray-800">Live System Updates</h2>
            </div>
            <div className="overflow-hidden rounded-lg shadow-sm border border-gray-100">
              <LiveUpdates />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-4 justify-between items-center">
            <button className="btn-modern flex items-center gap-2">
              <span>View Analytics</span>
              <span className="neon-glow absolute inset-0"></span>
            </button>
            <p className="text-sm text-gray-500">Last updated: {new Date().toLocaleTimeString()}</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
