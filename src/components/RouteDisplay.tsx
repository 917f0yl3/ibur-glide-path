
import React, { useState } from 'react';
import { Bus, ArrowRight, AlertCircle, Clock, MapPin } from 'lucide-react';
import { RouteResult } from '../context/BusContext';

interface RouteDisplayProps {
  results: RouteResult[] | { noRoute: boolean }[];
  from: string;
  to: string;
}

const RouteDisplay: React.FC<RouteDisplayProps> = ({ results, from, to }) => {
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0);
  
  // Handle no routes case
  if (results.length === 1 && 'noRoute' in results[0]) {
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
  
  // Group routes by bus lines (for showing similar route alternatives)
  const routesByBusLine = routesWithStopCount.reduce((acc, item) => {
    const busLine = item.route.routes.map(r => r.busId).join(',');
    if (!acc[busLine]) acc[busLine] = [];
    acc[busLine].push(item);
    return acc;
  }, {} as Record<string, typeof routesWithStopCount[0][]>);
  
  return (
    <div className="search-container bg-opacity-60 animate-fade-in">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          {routesWithStopCount.length} {routesWithStopCount.length === 1 ? 'route' : 'routes'} found from {from} to {to}
        </h3>
        
        {/* Bus line summary */}
        <div className="grid grid-cols-1 gap-3 mb-6">
          <div className="flex flex-wrap gap-2 mb-3">
            {Object.entries(routesByBusLine).map(([busLine, routes], index) => {
              const busNames = routes[0].route.routes.map(r => r.busName).join(' → ');
              const shortestInGroup = routes.reduce((prev, curr) => 
                prev.totalStops <= curr.totalStops ? prev : curr
              );
              
              const isShortestOverall = shortestInGroup === routesWithStopCount[0];
              
              return (
                <div 
                  key={index}
                  className="inline-flex items-center bg-gray-50 border rounded-full px-3 py-1"
                >
                  <span className="text-sm font-medium text-bus-dark">{busNames}</span>
                  {isShortestOverall && (
                    <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                      Shortest
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Route options */}
        <div className="flex flex-col space-y-2 mb-6">
          <p className="text-sm text-gray-600 mb-2">Select a route:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {routesWithStopCount.map((item, index) => (
              <button
                key={index}
                onClick={() => setSelectedRouteIndex(index)}
                className={`p-3 rounded-lg border transition-all duration-200 text-left ${
                  selectedRouteIndex === index 
                    ? 'border-bus-primary bg-bus-light bg-opacity-30 shadow'
                    : 'border-gray-200 hover:border-bus-light'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-medium">
                      {item.route.routes.map(r => r.busName).join(' → ')}
                    </span>
                    <div className="text-sm text-gray-600">
                      {item.route.direct ? 'Direct Route' : `${item.transferCount} ${item.transferCount === 1 ? 'Transfer' : 'Transfers'}`}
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
            ))}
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
        {currentRoute.routes.map((route, index) => (
          <div key={index} className="route-card">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-bus-primary rounded-lg">
                <Bus className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{route.busName}</h4>
                <p className="text-sm text-gray-600">
                  {route.stops.length - 1} {route.stops.length - 1 === 1 ? 'stop' : 'stops'}
                </p>
              </div>
              <div className="text-right">
                <span className="inline-block bg-bus-light bg-opacity-50 text-bus-dark text-sm font-medium px-2 py-1 rounded">
                  Bus {route.busId}
                </span>
              </div>
            </div>

            <div className="pl-10">
              <div className="flex items-start mb-4">
                <div className="relative mr-4">
                  <div className="absolute top-0 left-1.5 bottom-0 w-0.5 bg-gradient-to-b from-bus-primary to-bus-accent"></div>
                  <div className="relative z-10 h-4 w-4 rounded-full bg-bus-primary flex items-center justify-center">
                    <div className="h-2 w-2 rounded-full bg-white"></div>
                  </div>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{route.from}</p>
                  <p className="text-sm text-gray-500">
                    {index === 0 ? 'Board here' : 'Transfer and board here'}
                  </p>
                </div>
              </div>

              {route.stops.length > 2 && (
                <div className="flex items-center mb-4">
                  <div className="relative mr-4">
                    <div className="absolute top-0 left-1.5 bottom-0 w-0.5 bg-gradient-to-b from-bus-primary to-bus-accent"></div>
                    <div className="h-6 flex items-center">
                      <div className="relative h-2 w-2 rounded-full bg-bus-light border border-bus-primary"></div>
                    </div>
                  </div>
                  <div className="text-sm w-full">
                    <details className="cursor-pointer group">
                      <summary className="flex items-center justify-between text-bus-primary font-medium hover:text-bus-accent transition-colors w-full pr-4">
                        <span className="flex items-center">
                          <span className="mr-1">{route.stops.length - 2} intermediate {route.stops.length - 2 === 1 ? 'stop' : 'stops'}</span>
                        </span>
                        <span className="text-xs group-open:rotate-180 transition-transform">▼</span>
                      </summary>
                      <ul className="mt-2 space-y-2 pt-2 bg-gray-50 rounded-md p-3">
                        {route.stops.slice(1, -1).map((stop, i) => (
                          <li key={i} className="relative flex items-center text-gray-600 pl-4 py-1 border-l-2 border-bus-light border-opacity-50">
                            <MapPin className="h-3 w-3 text-bus-primary mr-2" />
                            <span className="text-gray-800">{stop}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </div>
                </div>
              )}

              <div className="flex items-start">
                <div className="relative mr-4">
                  <div className="relative z-10 h-4 w-4 rounded-full bg-bus-accent flex items-center justify-center">
                    <div className="h-2 w-2 rounded-full bg-white"></div>
                  </div>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{route.to}</p>
                  <p className="text-sm text-gray-500">
                    {index < currentRoute.routes.length - 1 
                      ? 'Get off and transfer to next bus' 
                      : 'Arrive at destination'
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!currentRoute.direct && (
        <div className="flex justify-center mt-6">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-lg">
            <h4 className="font-medium text-amber-800 mb-1 flex items-center">
              <AlertCircle className="h-4 w-4 mr-2" />
              {currentRoute.routes.length === 2 ? 'Transfer Required' : 'Multiple Transfers Required'}
            </h4>
            <p className="text-sm text-amber-700">
              This route requires changing buses. Make sure to get off at the transfer point(s) and board the next bus.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RouteDisplay;
