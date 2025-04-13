import React, { useState, useEffect, useRef } from 'react';
import { Search, BusFront, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { useBus } from '../context/BusContext';
import BusRouteTree from './BusRouteTree';
import LoadingAnimation from './LoadingAnimation';
import { Input } from './ui/input';
import { useTheme } from '../hooks/use-theme';
import { useIsMobile } from '../hooks/use-mobile';
import RouteIntersections from './RouteIntersections';

const SingleBusSearch: React.FC = () => {
  const { busRoutes, loading, setLoading } = useBus();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredRoutes, setFilteredRoutes] = useState(busRoutes);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [showAllRoutes, setShowAllRoutes] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const routeDetailRef = useRef<HTMLDivElement>(null);
  const { isVersion2 } = useTheme();
  const isMobile = useIsMobile();

  const allStops = React.useMemo(() => {
    const stops = new Set<string>();
    busRoutes.forEach(route => {
      route.stops.forEach(stop => stops.add(stop));
    });
    return Array.from(stops);
  }, [busRoutes]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = busRoutes.filter(route => 
        route.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        route.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        route.stops.some(stop => stop.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredRoutes(filtered);
      
      const stopSuggestions = allStops
        .filter(stop => stop.toLowerCase().includes(searchTerm.toLowerCase()))
        .slice(0, 5);
      setSuggestions(stopSuggestions);
    } else {
      setFilteredRoutes(busRoutes);
      setSuggestions([]);
    }
  }, [searchTerm, busRoutes, allStops]);

  const handleRouteSelect = (routeId: string) => {
    setLoading(true);
    setSelectedRoute(routeId);
    
    setTimeout(() => {
      setLoading(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 800);
  };
  
  const handleSuggestionSelect = (suggestion: string) => {
    setSearchTerm(suggestion);
    setShowSuggestions(false);
    
    const routesWithStop = busRoutes.filter(route => 
      route.stops.some(stop => stop === suggestion)
    );
    
    setFilteredRoutes(routesWithStop);
  };

  const displayRoutes = showAllRoutes ? filteredRoutes : filteredRoutes.slice(0, 4);
  
  const hasMoreRoutes = filteredRoutes.length > 4;

  const getStatusColor = (route: any) => {
    if (!route.status) return '';
    
    switch(route.status) {
      case 'active':
        return isVersion2 ? 'border-green-400 from-green-400/20 to-green-600/10' : 'border-green-300 bg-green-50';
      case 'trial':
        return isVersion2 ? 'border-blue-400 from-blue-400/20 to-blue-600/10' : 'border-blue-300 bg-blue-50';
      case 'unavailable':
        return isVersion2 ? 'border-yellow-400 from-yellow-400/20 to-yellow-600/10' : 'border-yellow-300 bg-yellow-50';
      case 'suspended':
        return isVersion2 ? 'border-red-400 from-red-400/20 to-red-600/10' : 'border-red-300 bg-red-50';
      default:
        return '';
    }
  };

  const getRouteColorStyles = (route: any) => {
    if (!route.color) return {};

    return {
      backgroundColor: `${route.color}15`,
      borderColor: route.color,
      color: route.color
    };
  };

  const getRouteBusIconColor = (route: any) => {
    if (selectedRoute === route.id) return 'text-white';
    
    if (route.color) return `text-[${route.color}]`;
    
    return isVersion2 ? 'text-bus-accent' : 'text-bus-primary';
  };

  const groupedRoutes = React.useMemo(() => {
    const grouped: Record<string, typeof busRoutes> = {};
    
    busRoutes.forEach(route => {
      const type = route.type || 'Other';
      if (!grouped[type]) {
        grouped[type] = [];
      }
      grouped[type].push(route);
    });
    
    return grouped;
  }, [busRoutes]);

  return (
    <div className="w-full max-w-4xl mx-auto px-1 sm:px-4 pb-20 mt-2 sm:mt-10">
      {selectedRoute && !loading && (
        <div className="mb-8 animate-fade-in" ref={routeDetailRef}>
          <BusRouteTree routeId={selectedRoute} />
        </div>
      )}

      <div className={`search-container ${
        isVersion2 
          ? 'bg-gradient-to-br from-black/40 to-black/60 border-white/10 shadow-2xl' 
          : 'bg-gradient-to-r from-blue-50 to-sky-50'
      } animate-fade-in p-3 sm:p-6 rounded-xl`}>
        <h2 className={`text-2xl font-semibold mb-4 sm:mb-6 text-center ${
          isVersion2 
            ? 'text-white' 
            : 'text-bus-dark bg-clip-text text-transparent bg-gradient-to-r from-bus-primary to-bus-accent'
        }`}>
          Explore Bus Routes
        </h2>
        
        <div className="relative mb-4">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className={`h-5 w-5 ${isVersion2 ? 'text-white/50' : 'text-gray-400'}`} />
          </div>
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowSuggestions(e.target.value.length > 0);
            }}
            onFocus={() => {
              if (searchTerm.length > 0) {
                setShowSuggestions(true);
              }
            }}
            onBlur={() => {
              setTimeout(() => setShowSuggestions(false), 200);
            }}
            placeholder="Search by bus number, type or stop name..."
            className={`w-full pl-10 pr-4 py-2 rounded-lg transition-all duration-300 ${
              isVersion2 
                ? 'bg-white/10 border-white/20 focus:ring-bus-primary/30 hover:border-bus-accent/30 text-white placeholder:text-white/50' 
                : 'bg-white border-gray-300 focus:ring-2 focus:ring-bus-primary focus:border-transparent hover:border-bus-light'
            } shadow-sm`}
          />
          
          {showSuggestions && suggestions.length > 0 && (
            <div className={`absolute z-10 w-full mt-1 rounded-md shadow-lg ${
              isVersion2 ? 'bg-black/80 border border-white/10' : 'bg-white border border-gray-200'
            }`}>
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className={`px-4 py-2 cursor-pointer ${
                    isVersion2 
                      ? 'text-white/90 hover:bg-white/10' 
                      : 'text-gray-700 hover:bg-blue-50'
                  }`}
                  onClick={() => handleSuggestionSelect(suggestion)}
                >
                  {suggestion}
                </div>
              ))}
            </div>
          )}
        </div>
        
        {!searchTerm && (
          <>
            {groupedRoutes['BRT'] && groupedRoutes['BRT'].length > 0 && (
              <div className="mb-6">
                <h3 className={`text-sm font-medium mb-2 ${isVersion2 ? 'text-white/80' : 'text-gray-600'}`}>BRT Routes</h3>
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {groupedRoutes['BRT'].map((route) => (
                    <button
                      key={route.id}
                      onClick={() => handleRouteSelect(route.id)}
                      className={`p-1.5 sm:p-3 rounded-xl transition-all duration-300 transform hover:scale-105 flex flex-col items-center justify-center ${
                        selectedRoute === route.id
                          ? isVersion2 
                            ? 'bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light text-white shadow-xl' 
                            : 'bg-gradient-to-r from-bus-primary to-bus-accent text-white shadow-lg'
                          : isVersion2
                            ? `backdrop-blur-md bg-gradient-to-br from-white/10 to-white/5 border border-white/10 text-white hover:bg-white/15 hover:shadow-xl ${getStatusColor(route)}`
                            : `bg-white hover:bg-blue-50 text-gray-800 border-2 hover:shadow-lg ${getStatusColor(route)}`
                      } w-full aspect-square group`}
                      style={selectedRoute !== route.id && route.color ? getRouteColorStyles(route) : {}}
                    >
                      <div className={`p-1 sm:p-1.5 rounded-full ${
                        selectedRoute === route.id 
                          ? isVersion2 ? 'bg-white/30 animate-pulse' : 'bg-white/20' 
                          : isVersion2 ? 'bg-white/10' : 'bg-bus-light/20'
                        } mb-1 group-hover:scale-110 transition-transform duration-300`}>
                        <BusFront className={`h-3 w-3 sm:h-4 sm:w-4 ${
                          selectedRoute === route.id 
                            ? 'text-white' 
                            : route.color ? `text-[${route.color}]` : (isVersion2 ? 'text-bus-accent' : 'text-bus-primary')
                        }`} />
                      </div>
                      <span className={`text-xs font-medium ${
                        selectedRoute === route.id 
                          ? 'text-white' 
                          : isVersion2 ? 'text-white/90' : ''
                      }`}>
                        {route.name}
                      </span>
                      
                      {route.fare && (
                        <span className={`mt-1 text-[8px] sm:text-[10px] px-1.5 py-0.5 rounded-full ${
                          selectedRoute === route.id 
                            ? 'bg-white/20 text-white' 
                            : isVersion2 ? 'bg-white/10 text-white/90' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {route.fare}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {groupedRoutes['FR'] && groupedRoutes['FR'].length > 0 && (
              <div className="mb-6">
                <h3 className={`text-sm font-medium mb-2 ${isVersion2 ? 'text-white/80' : 'text-gray-600'}`}>Feeder Routes</h3>
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {(showAllRoutes ? groupedRoutes['FR'] : groupedRoutes['FR'].slice(0, 4)).map((route) => (
                    <button
                      key={route.id}
                      onClick={() => handleRouteSelect(route.id)}
                      className={`p-1.5 sm:p-3 rounded-xl transition-all duration-300 transform hover:scale-105 flex flex-col items-center justify-center ${
                        selectedRoute === route.id
                          ? isVersion2 
                            ? 'bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light text-white shadow-xl' 
                            : 'bg-gradient-to-r from-bus-primary to-bus-accent text-white shadow-lg'
                          : isVersion2
                            ? `backdrop-blur-md bg-gradient-to-br from-white/10 to-white/5 border border-white/10 text-white hover:bg-white/15 hover:shadow-xl ${getStatusColor(route)}`
                            : `bg-white hover:bg-blue-50 text-gray-800 border-2 hover:shadow-lg ${getStatusColor(route)}`
                      } w-full aspect-square group`}
                      style={selectedRoute !== route.id && route.color ? getRouteColorStyles(route) : {}}
                    >
                      <div className={`p-1 sm:p-1.5 rounded-full ${
                        selectedRoute === route.id 
                          ? isVersion2 ? 'bg-white/30 animate-pulse' : 'bg-white/20' 
                          : isVersion2 ? 'bg-white/10' : 'bg-bus-light/20'
                        } mb-1 group-hover:scale-110 transition-transform duration-300`}>
                        <BusFront className={`h-3 w-3 sm:h-4 sm:w-4 ${
                          selectedRoute === route.id 
                            ? 'text-white' 
                            : route.color ? `text-[${route.color}]` : (isVersion2 ? 'text-bus-accent' : 'text-bus-primary')
                        }`} />
                      </div>
                      <span className={`text-xs font-medium ${
                        selectedRoute === route.id 
                          ? 'text-white' 
                          : isVersion2 ? 'text-white/90' : ''
                      }`}>
                        {route.name}
                      </span>
                      
                      {route.status && (
                        <span className={`mt-1 text-[8px] sm:text-[10px] px-1.5 py-0.5 rounded-full ${
                          route.status === 'active' 
                            ? isVersion2 ? 'bg-green-400/30 text-green-200' : 'bg-green-100 text-green-800'
                            : route.status === 'unavailable'
                              ? isVersion2 ? 'bg-yellow-400/30 text-yellow-200' : 'bg-yellow-100 text-yellow-800'
                              : route.status === 'trial'
                                ? isVersion2 ? 'bg-blue-400/30 text-blue-200' : 'bg-blue-100 text-blue-800'
                                : isVersion2 ? 'bg-red-400/30 text-red-200' : 'bg-red-100 text-red-800'
                        }`}>
                          {route.status === 'active' ? 'Active' : 
                          route.status === 'unavailable' ? 'Unavailable' : 
                          route.status === 'trial' ? 'Trial' : 'Suspended'}
                        </span>
                      )}
                    </button>
                  ))}
                  
                  {groupedRoutes['FR'].length > 4 && !showAllRoutes && (
                    <button
                      onClick={() => setShowAllRoutes(true)}
                      className={`p-1.5 sm:p-3 rounded-xl transition-all duration-300 ${
                        isVersion2 
                          ? 'backdrop-blur-md bg-white/10 border border-white/10 text-white hover:bg-white/15'
                          : 'bg-blue-50 hover:bg-blue-100 text-bus-primary border border-blue-100'
                        } flex flex-col items-center justify-center hover:shadow-lg w-full aspect-square group`}
                    >
                      <div className={`p-1 sm:p-1.5 rounded-full ${
                        isVersion2 ? 'bg-white/10' : 'bg-white'
                        } mb-1 group-hover:scale-110 transition-transform duration-300`}>
                        <Plus className={`h-3 w-3 sm:h-4 sm:w-4 ${isVersion2 ? 'text-bus-accent' : 'text-bus-primary'}`} />
                      </div>
                      <span className={`text-xs font-medium ${isVersion2 ? 'text-white/90' : ''}`}>Show All</span>
                    </button>
                  )}
                </div>
              </div>
            )}
            
            {groupedRoutes['Shuttle'] && groupedRoutes['Shuttle'].length > 0 && (
              <div className="mb-6">
                <h3 className={`text-sm font-medium mb-2 ${isVersion2 ? 'text-white/80' : 'text-gray-600'}`}>Shuttle Services</h3>
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {groupedRoutes['Shuttle'].map((route) => (
                    <button
                      key={route.id}
                      onClick={() => handleRouteSelect(route.id)}
                      className={`p-1.5 sm:p-3 rounded-xl transition-all duration-300 transform hover:scale-105 flex flex-col items-center justify-center ${
                        selectedRoute === route.id
                          ? isVersion2 
                            ? 'bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light text-white shadow-xl' 
                            : 'bg-gradient-to-r from-bus-primary to-bus-accent text-white shadow-lg'
                          : isVersion2
                            ? `backdrop-blur-md bg-gradient-to-br from-white/10 to-white/5 border border-white/10 text-white hover:bg-white/15 hover:shadow-xl ${getStatusColor(route)}`
                            : `bg-white hover:bg-blue-50 text-gray-800 border-2 hover:shadow-lg ${getStatusColor(route)}`
                      } w-full aspect-square group`}
                      style={selectedRoute !== route.id && route.color ? getRouteColorStyles(route) : {}}
                    >
                      <div className={`p-1 sm:p-1.5 rounded-full ${
                        selectedRoute === route.id 
                          ? isVersion2 ? 'bg-white/30 animate-pulse' : 'bg-white/20' 
                          : isVersion2 ? 'bg-white/10' : 'bg-bus-light/20'
                        } mb-1 group-hover:scale-110 transition-transform duration-300`}>
                        <BusFront className={`h-3 w-3 sm:h-4 sm:w-4 ${
                          selectedRoute === route.id 
                            ? 'text-white' 
                            : route.color ? `text-[${route.color}]` : (isVersion2 ? 'text-bus-accent' : 'text-bus-primary')
                        }`} />
                      </div>
                      <span className={`text-xs font-medium ${
                        selectedRoute === route.id 
                          ? 'text-white' 
                          : isVersion2 ? 'text-white/90' : ''
                      }`}>
                        {route.name}
                      </span>
                      
                      {route.fare && (
                        <span className={`mt-1 text-[8px] sm:text-[10px] px-1.5 py-0.5 rounded-full ${
                          selectedRoute === route.id 
                            ? 'bg-white/20 text-white' 
                            : isVersion2 ? 'bg-white/10 text-white/90' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {route.fare}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {groupedRoutes['Other'] && groupedRoutes['Other'].length > 0 && (
              <div className="mb-6">
                <h3 className={`text-sm font-medium mb-2 ${isVersion2 ? 'text-white/80' : 'text-gray-600'}`}>Other Routes</h3>
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {groupedRoutes['Other'].map((route) => (
                    <button
                      key={route.id}
                      onClick={() => handleRouteSelect(route.id)}
                      className={`p-1.5 sm:p-3 rounded-xl transition-all duration-300 transform hover:scale-105 flex flex-col items-center justify-center ${
                        selectedRoute === route.id
                          ? isVersion2 
                            ? 'bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light text-white shadow-xl' 
                            : 'bg-gradient-to-r from-bus-primary to-bus-accent text-white shadow-lg'
                          : isVersion2
                            ? `backdrop-blur-md bg-gradient-to-br from-white/10 to-white/5 border border-white/10 text-white hover:bg-white/15 hover:shadow-xl ${getStatusColor(route)}`
                            : `bg-white hover:bg-blue-50 text-gray-800 border-2 hover:shadow-lg ${getStatusColor(route)}`
                      } w-full aspect-square group`}
                      style={selectedRoute !== route.id && route.color ? getRouteColorStyles(route) : {}}
                    >
                      <div className={`p-1 sm:p-1.5 rounded-full ${
                        selectedRoute === route.id 
                          ? isVersion2 ? 'bg-white/30 animate-pulse' : 'bg-white/20' 
                          : isVersion2 ? 'bg-white/10' : 'bg-bus-light/20'
                        } mb-1 group-hover:scale-110 transition-transform duration-300`}>
                        <BusFront className={`h-3 w-3 sm:h-4 sm:w-4 ${
                          selectedRoute === route.id 
                            ? 'text-white' 
                            : route.color ? `text-[${route.color}]` : (isVersion2 ? 'text-bus-accent' : 'text-bus-primary')
                        }`} />
                      </div>
                      <span className={`text-xs font-medium ${
                        selectedRoute === route.id 
                          ? 'text-white' 
                          : isVersion2 ? 'text-white/90' : ''
                      }`}>
                        {route.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        
        {searchTerm && (
          <div className="mt-4 sm:mt-6 grid grid-cols-4 gap-2 sm:gap-3">
            {displayRoutes.map((route) => (
              <button
                key={route.id}
                onClick={() => handleRouteSelect(route.id)}
                className={`p-1.5 sm:p-3 rounded-xl transition-all duration-300 transform hover:scale-105 flex flex-col items-center justify-center ${
                  selectedRoute === route.id
                    ? isVersion2 
                      ? 'bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light text-white shadow-xl' 
                      : 'bg-gradient-to-r from-bus-primary to-bus-accent text-white shadow-lg'
                    : isVersion2
                      ? `backdrop-blur-md bg-gradient-to-br from-white/10 to-white/5 border border-white/10 text-white hover:bg-white/15 hover:shadow-xl ${getStatusColor(route)}`
                      : `bg-white hover:bg-blue-50 text-gray-800 border-2 hover:shadow-lg ${getStatusColor(route)}`
                } w-full aspect-square group`}
                style={selectedRoute !== route.id && route.color ? getRouteColorStyles(route) : {}}
              >
                <div className={`p-1 sm:p-1.5 rounded-full ${
                  selectedRoute === route.id 
                    ? isVersion2 ? 'bg-white/30 animate-pulse' : 'bg-white/20' 
                    : isVersion2 ? 'bg-white/10' : 'bg-bus-light/20'
                  } mb-1 group-hover:scale-110 transition-transform duration-300`}>
                  <BusFront className={`h-3 w-3 sm:h-4 sm:w-4 ${
                    selectedRoute === route.id 
                      ? 'text-white' 
                      : route.color ? `text-[${route.color}]` : (isVersion2 ? 'text-bus-accent' : 'text-bus-primary')
                  }`} />
                </div>
                <span className={`text-xs font-medium ${
                  selectedRoute === route.id 
                    ? 'text-white' 
                    : isVersion2 ? 'text-white/90' : ''
                }`}>
                  {route.name}
                </span>
                
                {route.fare && (
                  <span className={`mt-1 text-[8px] sm:text-[10px] px-1.5 py-0.5 rounded-full ${
                    selectedRoute === route.id 
                      ? 'bg-white/20 text-white' 
                      : isVersion2 ? 'bg-white/10 text-white/90' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {route.fare}
                  </span>
                )}
                
                {route.status && !route.fare && (
                  <span className={`mt-1 text-[8px] sm:text-[10px] px-1.5 py-0.5 rounded-full ${
                    route.status === 'active' 
                      ? isVersion2 ? 'bg-green-400/30 text-green-200' : 'bg-green-100 text-green-800'
                      : route.status === 'unavailable'
                        ? isVersion2 ? 'bg-yellow-400/30 text-yellow-200' : 'bg-yellow-100 text-yellow-800'
                        : route.status === 'trial'
                          ? isVersion2 ? 'bg-blue-400/30 text-blue-200' : 'bg-blue-100 text-blue-800'
                          : isVersion2 ? 'bg-red-400/30 text-red-200' : 'bg-red-100 text-red-800'
                  }`}>
                    {route.status === 'active' ? 'Active' : 
                     route.status === 'unavailable' ? 'Unavailable' : 
                     route.status === 'trial' ? 'Trial' : 'Suspended'}
                  </span>
                )}
              </button>
            ))}
            
            {hasMoreRoutes && !showAllRoutes && (
              <button
                onClick={() => setShowAllRoutes(true)}
                className={`p-1.5 sm:p-3 rounded-xl transition-all duration-300 ${
                  isVersion2 
                    ? 'backdrop-blur-md bg-white/10 border border-white/10 text-white hover:bg-white/15'
                    : 'bg-blue-50 hover:bg-blue-100 text-bus-primary border border-blue-100'
                  } flex flex-col items-center justify-center hover:shadow-lg w-full aspect-square group`}
              >
                <div className={`p-1 sm:p-1.5 rounded-full ${
                  isVersion2 ? 'bg-white/10' : 'bg-white'
                  } mb-1 group-hover:scale-110 transition-transform duration-300`}>
                  <Plus className={`h-3 w-3 sm:h-4 sm:w-4 ${isVersion2 ? 'text-bus-accent' : 'text-bus-primary'}`} />
                </div>
                <span className={`text-xs font-medium ${isVersion2 ? 'text-white/90' : ''}`}>Show All</span>
              </button>
            )}
          </div>
        )}
        
        {showAllRoutes && filteredRoutes.length > 4 && (
          <div className="mt-4 sm:mt-6 text-center">
            <button
              onClick={() => setShowAllRoutes(false)}
              className={`px-4 py-2 rounded-full transition-all duration-300 ${
                isVersion2 
                  ? 'bg-white/10 backdrop-blur-md border border-white/10 text-white hover:bg-white/15'
                  : 'bg-white hover:bg-blue-50 text-bus-primary border border-blue-100'
                } flex items-center justify-center gap-1 hover:shadow-md mx-auto`}
            >
              <ChevronUp className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-xs sm:text-sm font-medium">Show Less</span>
            </button>
          </div>
        )}
        
        {searchTerm && filteredRoutes.length === 0 && (
          <div className={`text-center py-8 ${isVersion2 ? 'text-white/70' : 'text-gray-500'} animate-fade-in`}>
            No routes found matching "{searchTerm}"
          </div>
        )}
      </div>

      <div className="relative">
        {loading && <LoadingAnimation />}
      </div>

      {!loading && !selectedRoute && <RouteIntersections />}
    </div>
  );
};

export default SingleBusSearch;
