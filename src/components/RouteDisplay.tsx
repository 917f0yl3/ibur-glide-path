import React, { useState } from 'react';
import { Bus, ArrowRight, AlertCircle, Clock, MapPin, ChevronDown, ChevronUp, Tag, PersonStanding, Route as RouteIcon } from 'lucide-react';
import { RouteResult } from '../context/BusContext';
import { 
  getWalkingTransfer, 
  findAllNearbyTransfers,
  suggestWalkableRouteOption,
  majorTransferHubs,
  getWalkingConnectionForRoute,
  getOnwardRoutesFromWalkDestination
} from '../utils/walkingUtils';
import { useBus } from '../context/BusContext';

interface RouteDisplayProps {
  results: RouteResult[] | { noRoute: boolean }[];
  from: string;
  to: string;
}

const RouteDisplay: React.FC<RouteDisplayProps> = ({ results, from, to }) => {
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0);
  const [openStops, setOpenStops] = useState<Record<string, boolean>>({});
  const [showWalkingOptions, setShowWalkingOptions] = useState<Record<string, boolean>>({});
  const { busRoutes } = useBus();
  
  // Toggle open/close for intermediate stops
  const toggleStops = (routeIndex: number) => {
    setOpenStops(prev => ({
      ...prev,
      [routeIndex]: !prev[routeIndex]
    }));
  };

  // Toggle walking options for a route
  const toggleWalkingOptions = (routeKey: string) => {
    setShowWalkingOptions(prev => ({
      ...prev,
      [routeKey]: !prev[routeKey]
    }));
  };
  
  // Get available bus routes (used for finding alternative connections)
  const getAvailableBusRoutes = () => {
    // This would typically come from context or props
    // For now, we'll extract it from our results if they're valid route results
    if (results.length === 0 || 'noRoute' in results[0]) return [];
    
    const typedResults = results as RouteResult[];
    return typedResults.flatMap(result => result.routes);
  };
  
  // Handle no routes case
  if (results.length === 1 && 'noRoute' in results[0]) {
    // Get available bus routes for suggestions
    const availableRoutes = getAvailableBusRoutes();
    
    // Check for walking transfer suggestions
    const nearbyHubs = findAllNearbyTransfers(from);
    
    // Check if there's a walkable route via a major hub
    const walkableRouteOption = suggestWalkableRouteOption(from, to, availableRoutes);
    
    // If no nearby hubs or walkable options, show regular no route message
    if (nearbyHubs.length === 0 && !walkableRouteOption) {
      return (
        <div className="search-container bg-opacity-60 animate-fade-in">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No Routes Found</h3>
            <p className="text-gray-600">
              We couldn't find any routes from "{from}" to "{to}". 
              Please try different stops or contact customer service.
            </p>
          </div>
        </div>
      );
    }
    
    // Display combined walking + bus route suggestion
    return (
      <div className="search-container bg-gradient-to-r from-blue-50 to-cyan-50 animate-fade-in rounded-2xl shadow-lg border border-blue-100 p-6">
        <div className="mb-6">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-amber-500 mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No Direct Routes Found</h3>
            <p className="text-gray-600 mb-6">
              We couldn't find any direct routes from "{from}" to "{to}".
            </p>
            
            <div className="bg-white rounded-xl p-5 shadow-md max-w-md mx-auto">
              <h4 className="font-medium text-lg mb-4 text-bus-primary">Try This Alternative Route:</h4>
              
              {/* Prioritize walkable route option if available */}
              {walkableRouteOption ? (
                <div className="mb-6 bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center mb-3">
                    <div className="p-2 bg-blue-100 rounded-full mr-3">
                      <PersonStanding className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-blue-800">
                        Walk {walkableRouteOption.walkToHub.walkingTime} {walkableRouteOption.walkToHub.walkingTime === 1 ? 'minute' : 'minutes'} ({walkableRouteOption.walkToHub.distanceMeters}m) 
                      </p>
                      <p className="text-sm text-blue-600">
                        From {from} to {walkableRouteOption.walkToHub.hub}
                      </p>
                    </div>
                  </div>
                  
                  <div className="pl-10 border-l-2 border-dashed border-blue-300">
                    <p className="text-gray-700 mb-3">From there, take one of these buses:</p>
                    
                    <div className="space-y-3">
                      {walkableRouteOption.routes.slice(0, 3).map((route, idx) => (
                        <div 
                          key={idx} 
                          className="bg-white p-3 rounded-lg border border-blue-100 flex items-center"
                          style={{ borderLeft: route.color ? `4px solid ${route.color}` : '4px solid #0EA5E9' }}
                        >
                          <div 
                            className="p-2 rounded-lg mr-3 flex-shrink-0"
                            style={{ backgroundColor: route.color ? `${route.color}20` : '#0EA5E930' }}
                          >
                            <Bus className="h-5 w-5" style={{ color: route.color || '#0EA5E9' }} />
                          </div>
                          <div>
                            <p className="font-medium" style={{ color: route.color || '#0EA5E9' }}>{route.name || route.busName}</p>
                            <p className="text-xs text-gray-500">Arrives at {to}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <button 
                      className="mt-4 text-sm font-medium text-bus-primary hover:underline transition-all"
                      onClick={() => {
                        window.location.href = `/route-search?from=${encodeURIComponent(walkableRouteOption.walkToHub.hub)}&to=${encodeURIComponent(to)}`;
                      }}
                    >
                      See full route details from {walkableRouteOption.walkToHub.hub} to {to} →
                    </button>
                  </div>
                </div>
              ) : (
                // Fall back to simple nearby hubs if no walkable route option
                nearbyHubs.map((hub, index) => (
                  <div key={index} className="mb-6 last:mb-0 bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center mb-3">
                      <div className="p-2 bg-blue-100 rounded-full mr-3">
                        <PersonStanding className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-blue-800">
                          Walk {hub.walkingTime} {hub.walkingTime === 1 ? 'minute' : 'minutes'} ({hub.distanceMeters}m) 
                        </p>
                        <p className="text-sm text-blue-600">
                          From {from} to {hub.to}
                        </p>
                      </div>
                    </div>
                    
                    <div className="pl-10 border-l-2 border-dashed border-blue-300">
                      <p className="text-gray-700 mb-1">From there, you can find buses to other destinations.</p>
                      <button 
                        className="text-sm font-medium text-bus-primary hover:underline transition-all"
                        onClick={() => {
                          window.location.href = `/route-search?from=${encodeURIComponent(hub.to)}&to=${encodeURIComponent(to)}`;
                        }}
                      >
                        Search routes from {hub.to} to {to} →
                      </button>
                    </div>
                  </div>
                ))
              )}
              
              {/* Special callout for major hubs if relevant */}
              {(walkableRouteOption?.walkToHub?.hub && majorTransferHubs.includes(walkableRouteOption.walkToHub.hub)) && (
                <div className="mt-6 p-3 bg-amber-50 border border-amber-100 rounded-lg text-amber-800 text-sm">
                  <div className="flex items-start">
                    <AlertCircle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                    <p>
                      <span className="font-medium">{walkableRouteOption.walkToHub.hub}</span> is a major transfer hub with connections to multiple routes across the city.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // Handle multiple routes display
  const typedResults = results as RouteResult[];
  
  // Calculate total stops for each route
  const routesWithStopCount = typedResults.map(route => {
    const totalStops = route.routes.reduce((sum, r) => sum + r.stops.length - 1, 0);
    // Calculate total transfer count (number of buses - 1)
    const transferCount = route.routes.length - 1;
    return { route, totalStops, transferCount };
  });
  
  // Get the current selected route
  const currentRoute = routesWithStopCount[selectedRouteIndex].route;
  const currentTotalStops = routesWithStopCount[selectedRouteIndex].totalStops;
  
  return (
    <div className="search-container bg-gradient-to-r from-blue-50 to-cyan-50 animate-fade-in rounded-2xl shadow-lg border border-blue-100 p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-bus-primary to-bus-accent">
          {routesWithStopCount.length} {routesWithStopCount.length === 1 ? 'route' : 'routes'} found from {from} to {to}
        </h3>
        
        {/* Fare information */}
        <div className="flex items-center justify-center mb-6 bg-white rounded-full px-6 py-3 w-fit mx-auto shadow-sm">
          <Tag className="h-5 w-5 text-amber-500 mr-2" />
          <span className="font-medium text-gray-800">Fare: Rs. 50/-</span>
        </div>
        
        {/* Route options */}
        <div className="flex flex-col space-y-2 mb-6">
          <p className="text-sm text-gray-600 mb-2">Select a route:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {routesWithStopCount.map((item, index) => {
              // Determine color for route card border
              const mainRouteColor = item.route.routes[0]?.color || "#0EA5E9";
              
              // Check for walking connections in this route
              const routeHasWalkingConnection = item.route.routes.some(route => {
                const walkConnection = getWalkingConnectionForRoute(route, to);
                return walkConnection.canWalk;
              });
              
              return (
                <button
                  key={index}
                  onClick={() => setSelectedRouteIndex(index)}
                  className={`p-4 rounded-lg border transition-all duration-300 text-left hover:shadow-md ${
                    selectedRouteIndex === index 
                      ? 'border-bus-primary bg-blue-50 shadow-md transform scale-[1.02]'
                      : 'border-gray-200 hover:border-bus-light'
                  }`}
                  style={{
                    borderLeft: selectedRouteIndex === index ? `4px solid ${mainRouteColor}` : ""
                  }}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-medium">
                        {item.route.routes.map((r, i) => (
                          <React.Fragment key={i}>
                            {i > 0 && <span className="mx-1">→</span>}
                            <span style={{ color: r.color || undefined }}>
                              {r.busName}
                            </span>
                          </React.Fragment>
                        ))}
                      </span>
                      <div className="text-sm text-gray-600 flex items-center gap-2">
                        {item.route.direct ? 'Direct Route' : `${item.transferCount} ${item.transferCount === 1 ? 'Transfer' : 'Transfers'}`}
                        {routeHasWalkingConnection && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-700 border border-blue-200">
                            <PersonStanding className="h-3 w-3 mr-1" />
                            Walk option
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className={`text-sm font-medium ${index === 0 ? 'text-green-600' : 'text-gray-700'}`}>
                        {item.totalStops} {item.totalStops === 1 ? 'stop' : 'stops'}
                      </span>
                      {index === 0 && (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                          Shortest
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900">
            {currentRoute.direct ? 'Direct Route' : 'Connection Route'}
          </h3>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-bus-light text-bus-dark">
              {currentRoute.routes.length} {currentRoute.routes.length === 1 ? 'Bus' : 'Buses'}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
              {currentTotalStops} {currentTotalStops === 1 ? 'Stop' : 'Stops'}
            </span>
          </div>
        </div>
      </div>

      {/* Display the selected route */}
      <div className="space-y-6">
        {currentRoute.routes.map((route, routeIndex) => {
          const routeColor = route.color || "#0EA5E9";
          const routeKey = `${selectedRouteIndex}-${routeIndex}`;
          
          // Check if this route has walking connections
          const walkConnection = getWalkingConnectionForRoute(route, to);
          
          // Get onward routes if walking connection exists
          const onwardRoutes = walkConnection.canWalk && walkConnection.walkTo 
            ? getOnwardRoutesFromWalkDestination(walkConnection.walkTo, to, busRoutes).slice(0, 3)
            : [];
          
          // Check if this is not the last route segment
          const hasNextRoute = routeIndex < currentRoute.routes.length - 1;
          // If there's a next route, check if walking transfer is required
          const nextRoute = hasNextRoute ? currentRoute.routes[routeIndex + 1] : null;
          const walkingTransfer = nextRoute 
            ? getWalkingTransfer(route.to, nextRoute.from)
            : { required: false, distance: 0, time: 0 };
          
          return (
            <React.Fragment key={routeIndex}>
              <div 
                className="route-card bg-white hover:shadow-lg transition-all duration-300 rounded-xl p-4"
                style={{ borderLeft: `4px solid ${routeColor}` }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div 
                    className="p-2 rounded-lg transform transition-transform hover:scale-110"
                    style={{ background: `linear-gradient(to right, ${routeColor}, ${routeColor}CC)` }}
                  >
                    <Bus className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900" style={{ color: routeColor }}>
                      {route.busName}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {route.stops.length - 1} {route.stops.length - 1 === 1 ? 'stop' : 'stops'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span 
                      className="inline-block text-sm font-medium px-2 py-1 rounded"
                      style={{ 
                        backgroundColor: `${routeColor}20`, 
                        color: routeColor 
                      }}
                    >
                      Bus {route.busId}
                    </span>
                  </div>
                </div>

                {/* Walking Transfer Option */}
                {walkConnection.canWalk && onwardRoutes.length > 0 && (
                  <div className="mb-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-3 border border-blue-100">
                    <button
                      onClick={() => toggleWalkingOptions(routeKey)}
                      className="w-full flex items-center justify-between text-left hover:bg-blue-100 transition-colors rounded-lg p-2"
                    >
                      <div className="flex items-center gap-2">
                        <PersonStanding className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-800">
                          Walking Transfer Available
                        </span>
                        <span className="text-xs bg-blue-200 text-blue-700 px-2 py-1 rounded-full">
                          {walkConnection.walkingTime} min • {walkConnection.walkingDistance}m
                        </span>
                      </div>
                      {showWalkingOptions[routeKey] ? 
                        <ChevronUp className="h-4 w-4 text-blue-600" /> : 
                        <ChevronDown className="h-4 w-4 text-blue-600" />
                      }
                    </button>
                    
                    {showWalkingOptions[routeKey] && (
                      <div className="mt-3 space-y-2 animate-fade-in">
                        <div className="flex items-center gap-2 text-sm text-blue-700 mb-3">
                          <ArrowRight className="h-4 w-4" />
                          <span>Walk from <strong>{walkConnection.walkFrom}</strong> to <strong>{walkConnection.walkTo}</strong></span>
                        </div>
                        
                        <div className="space-y-2">
                          <p className="text-xs text-gray-600 font-medium">Then continue with:</p>
                          {onwardRoutes.map((onwardRoute, idx) => (
                            <div 
                              key={idx}
                              className="flex items-center gap-3 p-2 bg-white rounded-lg border border-blue-100 hover:shadow-sm transition-shadow"
                            >
                              <div 
                                className="p-1.5 rounded-md"
                                style={{ backgroundColor: onwardRoute.color ? `${onwardRoute.color}20` : '#0EA5E920' }}
                              >
                                <Bus className="h-3.5 w-3.5" style={{ color: onwardRoute.color || '#0EA5E9' }} />
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-medium" style={{ color: onwardRoute.color || '#0EA5E9' }}>
                                  {onwardRoute.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {walkConnection.walkTo} → {to}
                                </p>
                              </div>
                              <button
                                onClick={() => {
                                  window.location.href = `/route-search?from=${encodeURIComponent(walkConnection.walkTo!)}&to=${encodeURIComponent(to)}`;
                                }}
                                className="text-xs bg-blue-500 text-white px-2 py-1 rounded-md hover:bg-blue-600 transition-colors"
                              >
                                View Route
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                
                <div className="pl-10">
                  <div className="flex items-start mb-4">
                    <div className="relative mr-4">
                      <div 
                        className="absolute top-0 left-1.5 bottom-0 w-0.5"
                        style={{ background: `linear-gradient(to bottom, #22c55e, ${routeColor})` }}
                      ></div>
                      <div className="relative z-10 h-4 w-4 rounded-full bg-green-500 flex items-center justify-center animate-pulse-gentle">
                        <div className="h-2 w-2 rounded-full bg-white"></div>
                      </div>
                    </div>
                    <div>
                      <p className="font-medium text-green-600">{route.from}</p>
                      <p className="text-sm text-gray-500">
                        {routeIndex === 0 ? 'Board here' : 'Transfer and board here'}
                      </p>
                    </div>
                  </div>

                  {route.stops.length > 2 && (
                    <div className="flex items-center mb-4">
                      <div className="relative mr-4">
                        <div 
                          className="absolute top-0 left-1.5 bottom-0 w-0.5"
                          style={{ background: `linear-gradient(to bottom, ${routeColor}, ${routeColor})` }}
                        ></div>
                        <div className="h-6 flex items-center">
                          <div 
                            className="relative h-2 w-2 rounded-full border"
                            style={{ 
                              backgroundColor: `${routeColor}30`,
                              borderColor: routeColor
                            }}
                          ></div>
                        </div>
                      </div>
                      <div className="text-sm w-full">
                        <button 
                          onClick={() => toggleStops(routeIndex)}
                          className="flex items-center justify-between font-medium hover:text-bus-accent transition-colors w-full pr-4 focus:outline-none"
                          style={{ color: routeColor }}
                        >
                          <span className="flex items-center">
                            <span className="mr-1">{route.stops.length - 2} intermediate {route.stops.length - 2 === 1 ? 'stop' : 'stops'}</span>
                          </span>
                          <span className="text-xs transition-transform duration-300">
                            {openStops[routeIndex] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </span>
                        </button>
                        
                        {openStops[routeIndex] && (
                          <div 
                            className="mt-2 space-y-2 pt-2 rounded-md p-3 animate-fade-in"
                            style={{ backgroundColor: `${routeColor}10` }}
                          >
                            {route.stops.slice(1, -1).map((stop, stopIndex) => (
                              <div 
                                key={stopIndex} 
                                className="relative flex items-center text-gray-600 pl-4 py-1.5 hover:bg-blue-100 transition-colors duration-200 rounded-r-md"
                                style={{ 
                                  borderLeft: `2px solid ${routeColor}80`,
                                }}
                              >
                                <MapPin 
                                  className="h-3.5 w-3.5 mr-2 animate-pulse-gentle" 
                                  style={{ color: routeColor }}
                                />
                                <span className="text-gray-800">{stop}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex items-start">
                    <div className="relative mr-4">
                      <div className="relative z-10 h-4 w-4 rounded-full bg-red-500 flex items-center justify-center animate-pulse-gentle">
                        <div className="h-2 w-2 rounded-full bg-white"></div>
                      </div>
                    </div>
                    <div>
                      <p className="font-medium text-red-600">{route.to}</p>
                      <p className="text-sm text-gray-500">
                        {routeIndex < currentRoute.routes.length - 1 
                          ? (route as any).walkingTransferRequired
                            ? 'Get off here - walking transfer required' 
                            : 'Get off and transfer to next bus' 
                          : 'Arrive at destination'
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Enhanced walking transfer instructions */}
              {hasNextRoute && ((route as any).walkingTransferRequired || walkingTransfer.required) && (
                <div className="flex pl-14 py-3 animate-fade-in">
                  <div className="flex-grow flex items-center rounded-lg bg-blue-50 p-4 border border-blue-100 shadow-sm">
                    <div className="p-2 bg-blue-100 rounded-full mr-3">
                      <PersonStanding className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-800">
                        Walking Transfer Required
                      </p>
                      <p className="text-xs text-blue-600">
                        Walk {(route as any).walkingTime || walkingTransfer.time} {((route as any).walkingTime || walkingTransfer.time) === 1 ? 'minute' : 'minutes'} 
                        ({(route as any).walkingDistance || walkingTransfer.distance}m) from {(route as any).walkingTransferFrom || route.to} to {(route as any).walkingTransferTo || nextRoute?.from}
                      </p>
                    </div>
                    <div className="text-xs bg-blue-200 text-blue-700 px-2 py-1 rounded-full font-medium">
                      {(route as any).walkingTime || walkingTransfer.time} min walk
                    </div>
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {!currentRoute.direct && (
        <div className="flex justify-center mt-6 animate-fade-in">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-lg transform transition-transform hover:scale-[1.02]">
            <h4 className="font-medium text-amber-800 mb-1 flex items-center">
              <AlertCircle className="h-4 w-4 mr-2" />
              {currentRoute.routes.length === 2 ? 'Transfer Required' : 'Multiple Transfers Required'}
            </h4>
            <p className="text-sm text-amber-700">
              This route requires changing buses. Make sure to get off at the transfer point(s) and board the next bus.
              {currentRoute.routes.some((r, i) => {
                if (i < currentRoute.routes.length - 1) {
                  const transfer = getWalkingTransfer(r.to, currentRoute.routes[i+1].from);
                  return transfer.required;
                }
                return false;
              }) && " Some transfers require walking between stops."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RouteDisplay;
