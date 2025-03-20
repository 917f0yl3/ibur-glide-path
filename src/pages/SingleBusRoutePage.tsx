
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import SingleBusSearch from '../components/SingleBusSearch';
import LoadingAnimation from '../components/LoadingAnimation';

const SingleBusRoutePage = () => {
  const [loading, setLoading] = useState(true);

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
      
      <main className="container mx-auto px-4 py-8">
        <div className="animate-fade-in">
          <SingleBusSearch />
        </div>
      </main>
    </div>
  );
};

export default SingleBusRoutePage;
