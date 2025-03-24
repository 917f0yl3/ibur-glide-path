
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, Search, Route, ArrowRight, Heart, History, Star } from 'lucide-react';
import Navbar from '../components/Navbar';
import MobileNavbar from '../components/MobileNavbar';
import LoadingAnimation from '../components/LoadingAnimation';
import { useBus } from '../context/BusContext';
import { toast } from "../components/ui/use-toast";

const Index = () => {
  const navigate = useNavigate();
  const { 
    busRoutes, 
    setLoading, 
    favoriteRoutes, 
    recentSearches, 
    addFavoriteRoute,
    removeFavoriteRoute
  } = useBus();
  
  const [initialLoading, setInitialLoading] = useState(true);
  const [animationComplete, setAnimationComplete] = useState(false);
  const [favoriteBuses, setFavoriteBuses] = useState<Set<string>>(new Set());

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

  const toggleFavoriteBus = (busId: string) => {
    setFavoriteBuses(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(busId)) {
        newFavorites.delete(busId);
        toast({
          title: "Removed from favorites",
          description: `Bus ${busId} removed from favorites`,
        });
      } else {
        newFavorites.add(busId);
        toast({
          title: "Added to favorites",
          description: `Bus ${busId} added to favorites`,
        });
      }
      return newFavorites;
    });
  };

  if (initialLoading) {
    return <LoadingAnimation fullScreen />;
  }

  return (
    <div className="min-h-screen animated-bg">
      <Navbar />
      
      <main className="container mx-auto px-2 md:px-4 py-6 md:py-8 pb-16 md:pb-8 pt-16 md:pt-32">
        <section className={`flex flex-col items-center justify-center min-h-[60vh] md:min-h-[65vh] transition-all duration-700 ${animationComplete ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="text-center mb-8 max-w-3xl">
            <div className="inline-flex items-center justify-center h-20 w-20 bg-gradient-to-r from-bus-primary to-bus-accent rounded-full mb-6 shadow-lg animate-scale-in animate-bounce-gentle">
              <Bus className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-bus-primary to-bus-accent mb-4 animate-pulse-text">
              BusConnect
            </h1>
            <p className="text-xl text-gray-700 mb-8 animate-fade-in-slow">
              Find the perfect route for your journey with our intelligent bus route recommendation system.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
              <button
                onClick={() => navigate('/route-search')}
                className="neon-button flex items-center justify-center gap-3 px-6 py-4 bg-white bg-opacity-70 backdrop-blur-sm rounded-xl border border-white border-opacity-40 shadow-lg hover:shadow-xl transition-all duration-300 group hover:scale-[1.02] relative overflow-hidden"
              >
                <div className="neon-glow absolute inset-0 rounded-xl"></div>
                <div className="p-2 bg-gradient-to-r from-bus-primary to-bus-accent rounded-lg group-hover:scale-110 transition-all relative z-10">
                  <Search className="h-6 w-6 text-white" />
                </div>
                <div className="text-left relative z-10">
                  <h3 className="font-semibold text-gray-900">Route Search</h3>
                  <p className="text-sm text-gray-600">Find the best route from A to B</p>
                </div>
                <ArrowRight className="h-5 w-5 text-gray-400 ml-auto group-hover:text-bus-primary group-hover:translate-x-1 transition-all relative z-10" />
              </button>
              
              <button
                onClick={() => navigate('/single-bus')}
                className="neon-button flex items-center justify-center gap-3 px-6 py-4 bg-white bg-opacity-70 backdrop-blur-sm rounded-xl border border-white border-opacity-40 shadow-lg hover:shadow-xl transition-all duration-300 group hover:scale-[1.02] relative overflow-hidden"
              >
                <div className="neon-glow absolute inset-0 rounded-xl"></div>
                <div className="p-2 bg-gradient-to-r from-bus-primary to-bus-accent rounded-lg group-hover:scale-110 transition-all relative z-10">
                  <Route className="h-6 w-6 text-white" />
                </div>
                <div className="text-left relative z-10">
                  <h3 className="font-semibold text-gray-900">Bus Routes</h3>
                  <p className="text-sm text-gray-600">View detailed routes by bus</p>
                </div>
                <ArrowRight className="h-5 w-5 text-gray-400 ml-auto group-hover:text-bus-primary group-hover:translate-x-1 transition-all relative z-10" />
              </button>
            </div>
          </div>
          
          {/* Favorite Routes */}
          {favoriteRoutes.length > 0 && (
            <div className={`mt-6 w-full max-w-3xl transition-all duration-700 delay-300 ${animationComplete ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="glass-container p-3 md:p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-center mb-3">
                  <Heart className="h-5 w-5 text-bus-primary mr-2 fill-bus-light animate-pulse-gentle" />
                  <h2 className="text-lg font-medium text-gray-900">
                    Favorite Routes
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {favoriteRoutes.map(route => (
                    <div 
                      key={route.id}
                      className="px-3 py-2 bg-white rounded-lg text-sm font-medium text-bus-primary border border-bus-light cursor-pointer hover:shadow-md transition-all flex items-center gap-1 hover:scale-105 hover:bg-bus-light/10"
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
              <div className="glass-container p-3 md:p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-center mb-3">
                  <History className="h-5 w-5 text-bus-primary mr-2 animate-spin-slow" />
                  <h2 className="text-lg font-medium text-gray-900">
                    Recent Searches
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((search, index) => (
                    <div 
                      key={index}
                      className="px-3 py-2 bg-white rounded-lg text-sm font-medium text-gray-600 border border-gray-200 cursor-pointer hover:shadow-md transition-all flex items-center gap-1 hover:scale-105 hover:bg-gray-50"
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
            <div className="glass-container p-3 md:p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <h2 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
                <Bus className="h-5 w-5 text-bus-primary mr-2 animate-bus-wiggle" />
                Available Bus Routes
              </h2>
              <div className="flex flex-wrap gap-2">
                {busRoutes.filter(route => route.isActive).map(route => (
                  <div key={route.id} className="relative group">
                    <div 
                      className="px-3 py-1.5 bg-white rounded-lg text-sm font-medium text-bus-primary border border-bus-light cursor-pointer hover:shadow-md transition-all flex items-center gap-1 hover:scale-105 hover:bg-bus-light/10"
                      onClick={() => navigate('/single-bus')}
                    >
                      {route.name}
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavoriteBus(route.id);
                        }}
                        className="ml-1.5 p-0.5 text-gray-400 hover:text-bus-primary transition-colors"
                        aria-label={favoriteBuses.has(route.id) ? "Remove from favorites" : "Add to favorites"}
                      >
                        <Star 
                          className="h-3.5 w-3.5 transition-transform hover:rotate-12" 
                          fill={favoriteBuses.has(route.id) ? "#BAE6FD" : "none"} 
                        />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      
      {/* Footer */}
      <footer className="py-4 px-4 text-center border-t border-gray-200 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-center md:justify-between">
          <div className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} BusConnect. All rights reserved.
          </div>
          <div className="flex items-center mt-2 md:mt-0 text-sm text-gray-500">
            Made with <Heart className="h-4 w-4 text-red-500 mx-1 animate-pulse" fill="#f43f5e" /> from Cyberella Corps
          </div>
        </div>
      </footer>
      
      <MobileNavbar />
    </div>
  );
};

export default Index;
