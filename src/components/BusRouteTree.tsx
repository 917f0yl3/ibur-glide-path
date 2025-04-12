
import React from 'react';
import { Bus, Map, CreditCard, ArrowRight, Clock } from 'lucide-react';
import { useBus } from '../context/BusContext';
import { useTheme } from '../hooks/use-theme';

interface BusRouteTreeProps {
  routeId: string;
}

const BusRouteTree: React.FC<BusRouteTreeProps> = ({ routeId }) => {
  const { busRoutes } = useBus();
  const { isVersion2 } = useTheme();
  
  const route = busRoutes.find(r => r.id === routeId);
  
  if (!route) {
    return <div>Route not found</div>;
  }

  const getStatusLabel = (status?: string) => {
    if (!status) return 'Active';
    switch(status) {
      case 'active': return 'Active';
      case 'trial': return 'Trial';
      case 'unavailable': return 'Temporarily Unavailable';
      case 'suspended': return 'Suspended';
      default: return 'Active';
    }
  };

  const getStatusClass = (status?: string) => {
    if (!status) return isVersion2 ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-green-100 text-green-800';
    
    switch(status) {
      case 'active':
        return isVersion2 ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-green-100 text-green-800';
      case 'trial':
        return isVersion2 ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-blue-100 text-blue-800';
      case 'unavailable':
        return isVersion2 ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' : 'bg-yellow-100 text-yellow-800';
      case 'suspended':
        return isVersion2 ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-red-100 text-red-800';
      default:
        return isVersion2 ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-green-100 text-green-800';
    }
  };

  return (
    <div className={`search-container overflow-hidden ${isVersion2 ? 'bg-gradient-to-br from-black/40 to-black/60 border-white/10 shadow-2xl' : 'bg-opacity-60'}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div 
            className={`p-2 ${isVersion2 ? 'bg-gradient-to-r from-bus-primary to-bus-accent' : 'bg-bus-primary'} rounded-lg ${isVersion2 ? 'shadow-lg' : ''}`}
            style={route.color ? {background: route.color} : {}}
          >
            <Bus className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className={`text-xl font-semibold ${isVersion2 ? 'text-white' : 'text-gray-900'}`}>{route.name}</h3>
            <p className={`text-sm ${isVersion2 ? 'text-white/70' : 'text-gray-600'}`}>{route.stops.length} stops</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusClass(route.status)}`}>
            {getStatusLabel(route.status)}
          </span>
          <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center ${
            isVersion2 
              ? 'bg-white/10 text-white/90 border border-white/20' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            <CreditCard className="h-4 w-4 mr-1" />
            {route.fare ? `Fare: ${route.fare}` : 'Fare: Rs. 50/-'}
          </span>
        </div>
      </div>
      
      <div className="mt-4 flex justify-center mb-6">
        <div className={`${
          isVersion2 
            ? 'bg-white/5 backdrop-blur-lg border border-white/10' 
            : 'bg-white bg-opacity-60'
          } rounded-lg p-4 flex items-center gap-3 shadow-sm`}>
          <Map className={`h-5 w-5 ${isVersion2 ? 'text-bus-accent' : 'text-bus-primary'}`} />
          <span className={`text-sm font-medium ${isVersion2 ? 'text-white' : 'text-gray-800'}`}>
            <span className={`${
              isVersion2 
                ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                : 'bg-green-100 text-green-800'
              } px-2 py-1 rounded mr-1`}>FROM</span> 
            {route.stops[0]} 
            <ArrowRight className={`h-4 w-4 mx-2 inline ${isVersion2 ? 'text-white/50' : ''}`}/> 
            <span className={`${
              isVersion2 
                ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                : 'bg-red-100 text-red-800'
              } px-2 py-1 rounded ml-1`}>TO</span> 
            {route.stops[route.stops.length - 1]}
          </span>
        </div>
      </div>
      
      <div className="relative pl-10 max-h-[60vh] overflow-y-auto pb-4">
        {route.stops.map((stop, index) => (
          <div key={index} className="mb-8 last:mb-0">
            <div className="flex">
              <div className="relative mr-4">
                {index < route.stops.length - 1 && (
                  <div 
                    className={`absolute top-3 left-1.5 bottom-0 w-0.5 ${
                      isVersion2 
                        ? 'bg-gradient-to-b from-bus-primary via-bus-light to-bus-accent' 
                        : 'bg-bus-light'
                    }`}
                    style={route.color ? {background: `linear-gradient(to bottom, ${route.color}, ${route.color}50)`} : {}}
                  ></div>
                )}
                <div 
                  className={`relative z-10 h-3 w-3 rounded-full border-2 ${
                    index === 0 
                      ? isVersion2 ? 'bg-green-400 border-green-400 animate-pulse' : 'bg-bus-primary border-bus-primary' 
                      : index === route.stops.length - 1 
                        ? isVersion2 ? 'bg-red-400 border-red-400 animate-pulse' : 'bg-bus-accent border-bus-accent' 
                        : isVersion2 ? 'bg-white/20 border-white/40' : 'bg-white border-bus-light'
                  }`}
                  style={route.color && index !== 0 && index !== route.stops.length - 1 ? {borderColor: route.color} : {}}
                ></div>
              </div>
              <div>
                <p className={`font-medium ${
                  index === 0 
                    ? isVersion2 
                      ? 'text-green-400 bg-green-500/20 border border-green-500/30 px-2 py-1 rounded inline-block' 
                      : 'text-green-800 bg-green-100 px-2 py-1 rounded inline-block'
                    : index === route.stops.length - 1 
                      ? isVersion2 
                        ? 'text-red-400 bg-red-500/20 border border-red-500/30 px-2 py-1 rounded inline-block'
                        : 'text-red-800 bg-red-100 px-2 py-1 rounded inline-block'
                      : isVersion2 ? 'text-white/90' : 'text-gray-700'
                }`}>
                  {index === 0 && <span className="mr-2 text-xs font-bold">FROM</span>}
                  {index === route.stops.length - 1 && <span className="mr-2 text-xs font-bold">TO</span>}
                  {stop}
                </p>
                <p className={`text-sm ${isVersion2 ? 'text-white/60' : 'text-gray-500'} mt-1 flex items-center`}>
                  {index === 0 
                    ? <>
                        <Clock className={`h-3.5 w-3.5 mr-1 ${isVersion2 ? 'text-white/40' : ''}`} />
                        Starting Point
                      </> 
                    : index === route.stops.length - 1 
                      ? <>
                          <Clock className={`h-3.5 w-3.5 mr-1 ${isVersion2 ? 'text-white/40' : ''}`} />
                          Final Destination
                        </> 
                      : `Stop #${index}`}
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
