
import React from 'react';
import { Bus, Map, CreditCard } from 'lucide-react';
import { useBus } from '../context/BusContext';

interface BusRouteTreeProps {
  routeId: string;
}

const BusRouteTree: React.FC<BusRouteTreeProps> = ({ routeId }) => {
  const { busRoutes } = useBus();
  
  const route = busRoutes.find(r => r.id === routeId);
  
  if (!route) {
    return <div>Route not found</div>;
  }

  return (
    <div className="search-container bg-opacity-60">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-bus-primary rounded-lg">
            <Bus className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{route.name}</h3>
            <p className="text-sm text-gray-600">{route.stops.length} stops</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            route.isActive 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {route.isActive ? 'Active' : 'Inactive'}
          </span>
          <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800 flex items-center">
            <CreditCard className="h-4 w-4 mr-1" />
            Fare: Rs. 50/-
          </span>
        </div>
      </div>
      
      <div className="mt-4 flex justify-center mb-6">
        <div className="bg-white bg-opacity-60 rounded-lg p-4 flex items-center gap-3 shadow-sm">
          <Map className="h-5 w-5 text-bus-primary" />
          <span className="text-sm font-medium text-gray-800">
            <span className="bg-green-100 text-green-800 px-2 py-1 rounded mr-1">FROM</span> 
            {route.stops[0]} → 
            <span className="bg-red-100 text-red-800 px-2 py-1 rounded ml-1">TO</span> 
            {route.stops[route.stops.length - 1]}
          </span>
        </div>
      </div>
      
      <div className="relative pl-10">
        {route.stops.map((stop, index) => (
          <div key={index} className="mb-8 last:mb-0">
            <div className="flex">
              <div className="relative mr-4">
                {index < route.stops.length - 1 && (
                  <div className="absolute top-3 left-1.5 bottom-0 w-0.5 bg-bus-light"></div>
                )}
                <div className={`relative z-10 h-3 w-3 rounded-full border-2 ${
                  index === 0 ? 'bg-bus-primary border-bus-primary' :
                  index === route.stops.length - 1 ? 'bg-bus-accent border-bus-accent' :
                  'bg-white border-bus-light'
                }`}></div>
              </div>
              <div>
                <p className={`font-medium ${
                  index === 0 
                    ? 'text-green-800 bg-green-100 px-2 py-1 rounded inline-block' : 
                  index === route.stops.length - 1 
                    ? 'text-red-800 bg-red-100 px-2 py-1 rounded inline-block' 
                    : 'text-gray-700'
                }`}>
                  {stop}
                  {index === 0 && <span className="ml-2 text-xs font-bold">FROM</span>}
                  {index === route.stops.length - 1 && <span className="ml-2 text-xs font-bold">TO</span>}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {index === 0 ? 'Starting Point' : 
                   index === route.stops.length - 1 ? 'Final Destination' : 
                   `Stop #${index}`}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BusRouteTree;
