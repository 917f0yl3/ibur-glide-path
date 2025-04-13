
import React, { useMemo } from 'react';
import { useBus } from '../context/BusContext';
import { useTheme } from '../hooks/use-theme';
import { 
  Bus, 
  ArrowRight, 
  CornerDownRight,
  MapPin
} from 'lucide-react';

const RouteIntersections: React.FC = () => {
  const { busRoutes } = useBus();
  const { isVersion2 } = useTheme();

  const routeIntersections = useMemo(() => {
    // Create a map to track stops and their routes
    const stopMap: Record<string, string[]> = {};
    
    // Map each stop to the routes it belongs to
    busRoutes.forEach(route => {
      route.stops.forEach(stop => {
        if (!stopMap[stop]) {
          stopMap[stop] = [];
        }
        stopMap[stop].push(route.id);
      });
    });
    
    // Find transfer points (stops that appear in multiple routes)
    const transferPoints: {
      stop: string;
      routes: {
        id: string;
        name: string;
        type?: string;
        color?: string;
      }[];
    }[] = [];
    
    Object.entries(stopMap).forEach(([stop, routeIds]) => {
      if (routeIds.length > 1) {
        // This stop appears in multiple routes - it's a transfer point
        // Get details for each route
        const routeDetails = routeIds.map(id => {
          const route = busRoutes.find(r => r.id === id);
          return {
            id,
            name: route?.name || id,
            type: route?.type,
            color: route?.color
          };
        });
        
        // Include all stops that connect important routes - FR routes, Red Line, Orange Line, Green Line
        const isImportantStop = routeDetails.some(r => 
          r.type === 'BRT' || 
          r.id === 'RED-LINE' || 
          r.id === 'ORANGE-LINE' || 
          r.id === 'GREEN-LINE' ||
          r.id.startsWith('FR-')
        );
        
        if (isImportantStop) {
          transferPoints.push({
            stop,
            routes: routeDetails
          });
        }
      }
    });
    
    // Add specific important transfer stops that might not be caught automatically
    const keyTransferPoints = [
      "Faizabad Metro Station",
      "PIMS Metro Station",
      "Kashmir Highway Metro Station",
      "Kashmir Chowk",
      "Golra Morh Metro Station",
      "Golra Mor Metro Station",
      "N-5 Metro Station",
      "G-10 Highcourt Metro Station",
      "G-10 Metro Station",
      "NUST Metro Station",
      "Nust Metro Station",
      "PIMS Hospital",
      "Secretariat Metro"
    ];
    
    // Make sure all key transfer points are included if they exist in stopMap
    keyTransferPoints.forEach(stopName => {
      if (stopMap[stopName] && !transferPoints.some(p => p.stop === stopName)) {
        const routeIds = stopMap[stopName];
        if (routeIds.length > 0) {
          const routeDetails = routeIds.map(id => {
            const route = busRoutes.find(r => r.id === id);
            return {
              id,
              name: route?.name || id,
              type: route?.type,
              color: route?.color
            };
          });
          
          transferPoints.push({
            stop: stopName,
            routes: routeDetails
          });
        }
      }
    });
    
    // Sort transfer points by number of routes (most connections first)
    return transferPoints.sort((a, b) => b.routes.length - a.routes.length);
  }, [busRoutes]);

  if (routeIntersections.length === 0) {
    return null;
  }

  return (
    <div className={`search-container mt-8 ${
      isVersion2 
        ? 'bg-gradient-to-br from-black/40 to-black/60 border-white/10 shadow-2xl' 
        : 'bg-gradient-to-r from-cyan-50 to-blue-50 bg-opacity-60 border border-blue-100'
    } rounded-xl p-4 sm:p-6`}>
      <h2 className={`text-xl font-semibold mb-4 ${
        isVersion2 ? 'text-white' : 'text-bus-dark'
      }`}>
        Transfer Points & Route Intersections
      </h2>
      
      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
        {routeIntersections.slice(0, 12).map((point, index) => (
          <div 
            key={index}
            className={`p-3 rounded-lg ${
              isVersion2 
                ? 'bg-white/5 border border-white/10 hover:bg-white/10' 
                : 'bg-white border border-blue-100 hover:bg-blue-50'
            } transition-colors duration-200`}
          >
            <div className="flex items-center gap-2 mb-2">
              <MapPin className={`h-4 w-4 ${isVersion2 ? 'text-white/70' : 'text-bus-primary'}`} />
              <span className={`font-medium ${isVersion2 ? 'text-white' : 'text-bus-dark'}`}>
                {point.stop}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                isVersion2 
                  ? 'bg-white/10 text-white/70' 
                  : 'bg-blue-100 text-blue-800'
              }`}>
                {point.routes.length} routes
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
              {point.routes.map((route, routeIndex) => {
                const routeColor = route.color || "#0EA5E9";
                return (
                  <div 
                    key={routeIndex}
                    className={`flex items-center px-2 py-1.5 rounded ${
                      isVersion2 
                        ? 'bg-black/30 border border-white/5' 
                        : 'bg-white border border-gray-100'
                    }`}
                    style={{
                      borderColor: route.color ? `${route.color}50` : undefined,
                      borderLeft: `2px solid ${routeColor}`
                    }}
                  >
                    <div 
                      className="p-1 rounded-md mr-2"
                      style={{ backgroundColor: route.color || "#0EA5E9" }}
                    >
                      <Bus className="h-3 w-3 text-white" />
                    </div>
                    <span 
                      className={`text-sm ${isVersion2 ? 'text-white/90' : 'text-gray-700'}`}
                      style={{ color: !isVersion2 && route.color ? route.color : undefined }}
                    >
                      {route.name}
                    </span>
                    {route.type && (
                      <span className={`ml-auto text-xs px-1.5 py-0.5 rounded ${
                        isVersion2 
                          ? 'bg-white/10 text-white/70' 
                          : 'bg-gray-100 text-gray-600'
                      }`}
                      style={{
                        backgroundColor: !isVersion2 && route.color ? `${route.color}20` : undefined,
                        color: !isVersion2 && route.color ? route.color : undefined 
                      }}>
                        {route.type}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            
            <div className="mt-3">
              <h4 className={`text-xs font-medium mb-1 ${
                isVersion2 ? 'text-white/50' : 'text-gray-500'
              }`}>
                Possible transfers:
              </h4>
              <div className="space-y-1.5">
                {point.routes.slice(0, 3).map((fromRoute, fromIndex) => 
                  point.routes.slice(fromIndex + 1, fromIndex + 3).map((toRoute, toIndex) => (
                    <div 
                      key={`${fromIndex}-${toIndex}`}
                      className={`text-xs flex items-center ${
                        isVersion2 ? 'text-white/70' : 'text-gray-600'
                      }`}
                    >
                      <CornerDownRight className="h-3 w-3 mr-1" />
                      <span 
                        className="font-medium"
                        style={{ color: fromRoute.color || undefined }}
                      >
                        {fromRoute.name}
                      </span>
                      <ArrowRight className="h-3 w-3 mx-1" />
                      <span 
                        className="font-medium"
                        style={{ color: toRoute.color || undefined }}
                      >
                        {toRoute.name}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RouteIntersections;
