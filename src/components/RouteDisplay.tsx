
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
            We couldn't find any routes from "{from}" to "{to}". Please try different stops or contact customer service.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="search-container bg-opacity-60 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">
          {result.direct ? 'Direct Route Found' : 'Connection Route Found'}
        </h3>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-bus-light text-bus-dark">
          {result.routes.length} {result.routes.length === 1 ? 'Bus' : 'Buses'}
        </span>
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
                  {route.stops.length - 1} stops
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
                  <p className="text-sm text-gray-500">Board here</p>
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
                    {route.stops.length - 2} intermediate stops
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
                      ? 'Transfer to next bus' 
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
              Transfer Required
            </h4>
            <p className="text-sm text-amber-700">
              This route requires changing buses. Make sure to get off at the transfer point and board the next bus.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RouteDisplay;
