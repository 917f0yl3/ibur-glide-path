
import React from 'react';
import { Bus, ArrowRight, AlertCircle } from 'lucide-react';
import { RouteResult } from '../context/BusContext';

interface RouteDisplayProps {
  result: RouteResult | { noRoute: boolean };
  from: string;
  to: string;
}

const RouteDisplay: React.FC<RouteDisplayProps> = ({ result, from, to }) => {
  if ('noRoute' in result) {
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

  const totalStops = result.routes.reduce((sum, route) => sum + route.stops.length - 1, 0);

  return (
    <div className="search-container bg-opacity-60 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">
          {result.direct ? 'Direct Route Found' : 'Connection Route Found'}
        </h3>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-bus-light text-bus-dark">
            {result.routes.length} {result.routes.length === 1 ? 'Bus' : 'Buses'}
          </span>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            {totalStops} {totalStops === 1 ? 'Stop' : 'Stops'}
          </span>
        </div>
      </div>

      <div className="space-y-6">
        {result.routes.map((route, index) => (
          <div key={index} className="route-card">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-bus-primary rounded-lg">
                <Bus className="h-5 w-5 text-white" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900">{route.busName}</h4>
                <p className="text-sm text-gray-600">
                  {route.stops.length - 1} {route.stops.length - 1 === 1 ? 'stop' : 'stops'}
                </p>
              </div>
            </div>

            <div className="pl-10">
              <div className="flex items-start mb-4">
                <div className="relative mr-4">
                  <div className="absolute top-0 left-1.5 bottom-0 w-0.5 bg-gray-200"></div>
                  <div className="relative z-10 h-3 w-3 rounded-full bg-bus-primary"></div>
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
                    <div className="absolute top-0 left-1.5 bottom-0 w-0.5 bg-gray-200"></div>
                    <div className="h-6">
                      <div className="relative top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-gray-300"></div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    <details className="cursor-pointer">
                      <summary>{route.stops.length - 2} intermediate stops</summary>
                      <ul className="ml-2 mt-2 space-y-1">
                        {route.stops.slice(1, -1).map((stop, i) => (
                          <li key={i} className="text-gray-600">{stop}</li>
                        ))}
                      </ul>
                    </details>
                  </div>
                </div>
              )}

              <div className="flex items-start">
                <div className="relative mr-4">
                  <div className="relative z-10 h-3 w-3 rounded-full bg-bus-accent"></div>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{route.to}</p>
                  <p className="text-sm text-gray-500">
                    {index < result.routes.length - 1 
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

      {!result.direct && (
        <div className="flex justify-center mt-6">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-lg">
            <h4 className="font-medium text-amber-800 mb-1 flex items-center">
              <AlertCircle className="h-4 w-4 mr-2" />
              {result.routes.length === 2 ? 'Transfer Required' : 'Multiple Transfers Required'}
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
