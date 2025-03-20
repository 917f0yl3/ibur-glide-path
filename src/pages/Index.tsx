
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, Search, Route, ArrowRight, Heart, History } from 'lucide-react';
import Navbar from '../components/Navbar';
import LoadingAnimation from '../components/LoadingAnimation';
import { useBus } from '../context/BusContext';

const Index = () => {
  const navigate = useNavigate();
  const { busRoutes, setLoading, favoriteRoutes, recentSearches } = useBus();
  const [initialLoading, setInitialLoading] = useState(true);
  const [animationComplete, setAnimationComplete] = useState(false);

  useEffect(() => {
    setLoading(true);
    // Simulate initial loading
    const timer = setTimeout(() => {
      setInitialLoading(false);
      setLoading(false);
      
      // Trigger animation completion after loading
      setTimeout(() => {
        setAnimationComplete(true);
      }, 100);
    }, 2000);

    return () => clearTimeout(timer);
  }, [setLoading]);

  const handleSearchRoute = (from: string, to: string) => {
    // Navigate to search page with params
    navigate(`/route-search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
  };

  if (initialLoading) {
    return <LoadingAnimation fullScreen />;
  }

  return (
    <div className="min-h-screen animated-bg">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <section className={`flex flex-col items-center justify-center min-h-[70vh] transition-all duration-700 ${animationComplete ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="text-center mb-12 max-w-3xl">
            <div className="inline-flex items-center justify-center h-20 w-20 bg-bus-primary rounded-full mb-6 shadow-lg animate-scale-in">
              <Bus className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              BusConnect
            </h1>
            <p className="text-xl text-gray-700 mb-8">
              Find the perfect route for your journey with our intelligent bus route recommendation system.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button
                onClick={() => navigate('/route-search')}
                className="flex items-center justify-center gap-3 px-6 py-4 bg-white bg-opacity-70 backdrop-blur-sm rounded-xl border border-white border-opacity-40 shadow-lg hover:shadow-xl transition-all duration-300 group"
              >
                <div className="p-2 bg-bus-primary rounded-lg group-hover:bg-bus-accent transition-colors">
                  <Search className="h-6 w-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Route Search</h3>
                  <p className="text-sm text-gray-600">Find the best route from A to B</p>
                </div>
                <ArrowRight className="h-5 w-5 text-gray-400 ml-auto group-hover:text-bus-primary group-hover:translate-x-1 transition-all" />
              </button>
              
              <button
                onClick={() => navigate('/single-bus')}
                className="flex items-center justify-center gap-3 px-6 py-4 bg-white bg-opacity-70 backdrop-blur-sm rounded-xl border border-white border-opacity-40 shadow-lg hover:shadow-xl transition-all duration-300 group"
              >
                <div className="p-2 bg-bus-primary rounded-lg group-hover:bg-bus-accent transition-colors">
                  <Route className="h-6 w-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Bus Routes</h3>
                  <p className="text-sm text-gray-600">View detailed routes by bus</p>
                </div>
                <ArrowRight className="h-5 w-5 text-gray-400 ml-auto group-hover:text-bus-primary group-hover:translate-x-1 transition-all" />
              </button>
            </div>
          </div>
          
          {/* Favorite Routes */}
          {favoriteRoutes.length > 0 && (
            <div className={`mt-8 w-full max-w-3xl transition-all duration-700 delay-300 ${animationComplete ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="glass-container p-6">
                <div className="flex items-center mb-3">
                  <Heart className="h-5 w-5 text-bus-primary mr-2" />
                  <h2 className="text-lg font-medium text-gray-900">
                    Favorite Routes
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {favoriteRoutes.map(route => (
                    <div 
                      key={route.id}
                      className="px-3 py-2 bg-white rounded-lg text-sm font-medium text-bus-primary border border-bus-light cursor-pointer hover:shadow-md transition-all flex items-center gap-1"
                      onClick={() => handleSearchRoute(route.from, route.to)}
                    >
                      <span>{route.from}</span>
                      <ArrowRight className="h-3 w-3 mx-1" />
                      <span>{route.to}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div className={`mt-4 w-full max-w-3xl transition-all duration-700 delay-400 ${animationComplete ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="glass-container p-6">
                <div className="flex items-center mb-3">
                  <History className="h-5 w-5 text-bus-primary mr-2" />
                  <h2 className="text-lg font-medium text-gray-900">
                    Recent Searches
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((search, index) => (
                    <div 
                      key={index}
                      className="px-3 py-2 bg-white rounded-lg text-sm font-medium text-gray-600 border border-gray-200 cursor-pointer hover:shadow-md transition-all flex items-center gap-1"
                      onClick={() => handleSearchRoute(search.from, search.to)}
                    >
                      <span>{search.from}</span>
                      <ArrowRight className="h-3 w-3 mx-1" />
                      <span>{search.to}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          <div className={`mt-4 w-full max-w-3xl transition-all duration-700 delay-500 ${animationComplete ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="glass-container p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-3">
                Available Bus Routes
              </h2>
              <div className="flex flex-wrap gap-2">
                {busRoutes.filter(route => route.isActive).map(route => (
                  <div 
                    key={route.id}
                    className="px-3 py-1.5 bg-white rounded-lg text-sm font-medium text-bus-primary border border-bus-light cursor-pointer hover:shadow-md transition-all"
                    onClick={() => navigate('/single-bus')}
                  >
                    {route.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Index;
