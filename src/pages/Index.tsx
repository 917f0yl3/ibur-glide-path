
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, Search, Route, ArrowRight, Heart, History, Star, ChevronRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import MobileNavbar from '../components/MobileNavbar';
import LoadingAnimation from '../components/LoadingAnimation';
import { useBus } from '../context/BusContext';
import { toast } from "../components/ui/use-toast";
import { Button } from "../components/ui/button";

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

  // Limit to only 4 recent searches
  const limitedRecentSearches = recentSearches.slice(0, 4);
  
  // Get active routes and limit to 6
  const activeRoutes = busRoutes.filter(route => route.isActive);
  const limitedBusRoutes = activeRoutes.slice(0, 6);

  return (
    <div className="min-h-screen animated-bg">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 pb-24 md:pb-8">
        <section className={`flex flex-col items-center justify-center min-h-[70vh] md:min-h-[75vh] transition-all duration-700 ${animationComplete ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="text-center mb-8 max-w-3xl mt-28 md:mt-36">
            <div className="inline-flex items-center justify-center h-20 w-20 bg-gradient-to-r from-bus-primary to-bus-accent rounded-full mb-6 shadow-lg animate-scale-in">
              <Bus className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-bus-primary to-bus-accent mb-4">
              BusConnect
            </h1>
            <p className="text-xl text-gray-700 mb-8">
              Find the perfect route for your journey with our intelligent bus route recommendation system.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
              <button
                onClick={() => navigate('/route-search')}
                className="flex items-center justify-center gap-3 px-6 py-4 bg-white bg-opacity-70 backdrop-blur-sm rounded-xl border border-white border-opacity-40 shadow-lg hover:shadow-xl transition-all duration-300 group hover:scale-[1.02]"
              >
                <div className="p-2 bg-gradient-to-r from-bus-primary to-bus-accent rounded-lg group-hover:scale-110 transition-all">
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
                className="flex items-center justify-center gap-3 px-6 py-4 bg-white bg-opacity-70 backdrop-blur-sm rounded-xl border border-white border-opacity-40 shadow-lg hover:shadow-xl transition-all duration-300 group hover:scale-[1.02]"
              >
                <div className="p-2 bg-gradient-to-r from-bus-primary to-bus-accent rounded-lg group-hover:scale-110 transition-all">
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
            <div className={`mt-6 w-full max-w-3xl transition-all duration-700 delay-300 ${animationComplete ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="glass-container p-4 md:p-6 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center mb-3">
                  <Heart className="h-5 w-5 text-bus-primary mr-2 fill-bus-light" />
                  <h2 className="text-lg font-medium text-gray-900">
                    Favorite Routes
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {favoriteRoutes.map(route => (
                    <div 
                      key={route.id}
                      className="px-3 py-2 bg-white rounded-lg text-sm font-medium text-bus-primary border border-bus-light cursor-pointer hover:shadow-md transition-all flex items-center gap-1 hover:scale-105"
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
          
          {/* Recent Searches - limited to 4 */}
          {limitedRecentSearches.length > 0 && (
            <div className={`mt-4 w-full max-w-3xl transition-all duration-700 delay-400 ${animationComplete ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="glass-container p-4 md:p-6 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center mb-3">
                  <History className="h-5 w-5 text-bus-primary mr-2" />
                  <h2 className="text-lg font-medium text-gray-900">
                    Recent Searches
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {limitedRecentSearches.map((search, index) => (
                    <div 
                      key={index}
                      className="px-3 py-2 bg-white rounded-lg text-sm font-medium text-gray-600 border border-gray-200 cursor-pointer hover:shadow-md transition-all flex items-center gap-1 hover:scale-105"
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
          
          {/* Available Bus Routes - limited to 6 with View All button */}
          <div className={`mt-4 w-full max-w-3xl transition-all duration-700 delay-500 ${animationComplete ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="glass-container p-4 md:p-6 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <Route className="h-5 w-5 text-bus-primary mr-2" />
                  <h2 className="text-lg font-medium text-gray-900">
                    Available Bus Routes
                  </h2>
                </div>
                {activeRoutes.length > 6 && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-bus-primary text-sm flex items-center"
                    onClick={() => navigate('/single-bus')}
                  >
                    View All <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {limitedBusRoutes.map(route => (
                  <div key={route.id} className="relative group">
                    <div 
                      className="px-3 py-1.5 bg-white rounded-lg text-sm font-medium text-bus-primary border border-bus-light cursor-pointer hover:shadow-md transition-all flex items-center gap-1 hover:scale-105"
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
                          className="h-3.5 w-3.5" 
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
      
      <MobileNavbar />
    </div>
  );
};

export default Index;
