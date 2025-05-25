
import { BusRoute } from '../context/BusContext';

// Walking transfer data
interface WalkingTransfer {
  from: string;
  to: string;
  distance: number;
  time: number;
  required: boolean;
}

// Walking transfer data
interface WalkingTransferData {
  distance: number;
  time: number;
}

// Nearby transfer hub
interface NearbyTransferHub {
  to: string;
  distanceMeters: number;
  walkingTime: number;
}

// Walkable route option
interface WalkableRouteOption {
  walkToHub: {
    hub: string;
    distanceMeters: number;
    walkingTime: number;
  };
  routes: any[];
}

// Walking connection interface
interface WalkingConnection {
  canWalk: boolean;
  walkFrom: string | null;
  walkTo: string | null;
  walkingTime: number;
  walkingDistance: number;
}

// Check if a stop is a PIMS stop
export const isPimsStop = (stop: string) => {
  const lowerStop = stop.toLowerCase();
  return lowerStop.includes('pims hospital') || lowerStop.includes('pims metro station');
};

// Get walking transfer data
export const getWalkingTransferData = (from: string, to: string): WalkingTransferData => {
  const distance = 500; // meters
  const walkingSpeed = 1.4; // meters per second (average walking speed)
  const time = Math.round(distance / walkingSpeed / 60); // minutes
  return { distance, time };
};

// Get walking transfer
export const getWalkingTransfer = (from: string, to: string): WalkingTransfer => {
  if (
    (from.toLowerCase().includes('pims hospital') && to.toLowerCase().includes('pims metro station')) ||
    (from.toLowerCase().includes('pims metro station') && to.toLowerCase().includes('pims hospital'))
  ) {
    const { distance, time } = getWalkingTransferData(from, to);
    return { from, to, distance, time, required: true };
  }
  return { from, to, distance: 0, time: 0, required: false };
};

// Enhanced function to find routes via PIMS walking transfer with comprehensive search
export const findRoutesViaPimsWalkingTransfer = (from: string, to: string, busRoutes: any[]) => {
  console.log(`🚶‍♂️ Searching for routes from ${from} to ${to} via PIMS walking transfer...`);
  
  const foundRoutes: any[] = [];
  
  // First, find routes TO PIMS Hospital from the starting point
  const routesToPimsHospital = busRoutes.filter(route => 
    route.stops.includes(from) && route.stops.includes('PIMS Hospital')
  );
  
  console.log(`Found ${routesToPimsHospital.length} routes to PIMS Hospital from ${from}`);
  
  if (routesToPimsHospital.length > 0) {
    // For each route to PIMS Hospital, check if we can walk to PIMS Metro and find onward routes
    routesToPimsHospital.forEach(firstRoute => {
      console.log(`Checking route ${firstRoute.name} to PIMS Hospital...`);
      
      // Get walking transfer from PIMS Hospital to PIMS Metro Station
      const walkTransfer = getWalkingTransfer('PIMS Hospital', 'PIMS Metro Station');
      
      if (walkTransfer.required) {
        console.log(`✅ Walking transfer available: ${walkTransfer.time} min, ${walkTransfer.distance}m`);
        
        // Now search ALL routes from PIMS Metro Station to destination
        const onwardRoutes = busRoutes.filter(route => 
          route.stops.includes('PIMS Metro Station') && route.stops.includes(to)
        );
        
        console.log(`Found ${onwardRoutes.length} onward routes from PIMS Metro Station to ${to}`);
        
        // Only proceed if there are actual onward routes available
        if (onwardRoutes.length > 0) {
          // Create route combinations for each onward route found
          onwardRoutes.forEach(secondRoute => {
            const fromIndex = firstRoute.stops.indexOf(from);
            const toHospitalIndex = firstRoute.stops.indexOf('PIMS Hospital');
            const fromMetroIndex = secondRoute.stops.indexOf('PIMS Metro Station');
            const toDestinationIndex = secondRoute.stops.indexOf(to);
            
            if (fromIndex !== -1 && toHospitalIndex !== -1 && fromMetroIndex !== -1 && toDestinationIndex !== -1) {
              const firstSegmentStops = firstRoute.stops.slice(fromIndex, toHospitalIndex + 1);
              const secondSegmentStops = secondRoute.stops.slice(fromMetroIndex, toDestinationIndex + 1);
              
              const combinedRoute = {
                direct: false,
                routes: [
                  {
                    busId: firstRoute.id,
                    busName: firstRoute.name,
                    from: from,
                    to: 'PIMS Hospital',
                    stops: firstSegmentStops,
                    color: firstRoute.color,
                    type: firstRoute.type
                  },
                  {
                    busId: secondRoute.id,
                    busName: secondRoute.name,
                    from: 'PIMS Metro Station',
                    to: to,
                    stops: secondSegmentStops,
                    color: secondRoute.color,
                    type: secondRoute.type,
                    walkingTransferRequired: true,
                    walkingTransferFrom: 'PIMS Hospital',
                    walkingTransferTo: 'PIMS Metro Station',
                    walkingTime: walkTransfer.time,
                    walkingDistance: walkTransfer.distance
                  }
                ],
                totalStops: firstSegmentStops.length + secondSegmentStops.length - 2,
                transferCount: 1,
                walkingTransfer: true
              };
              
              foundRoutes.push(combinedRoute);
              console.log(`✅ Added combination route: ${firstRoute.name} → [WALK] → ${secondRoute.name}`);
            }
          });
        }
      }
    });
  }
  
  // Also check the reverse: routes TO PIMS Metro Station, then walk to PIMS Hospital
  const routesToPimsMetro = busRoutes.filter(route => 
    route.stops.includes(from) && route.stops.includes('PIMS Metro Station')
  );
  
  console.log(`Found ${routesToPimsMetro.length} routes to PIMS Metro Station from ${from}`);
  
  if (routesToPimsMetro.length > 0) {
    routesToPimsMetro.forEach(firstRoute => {
      console.log(`Checking route ${firstRoute.name} to PIMS Metro Station...`);
      
      // Get walking transfer from PIMS Metro Station to PIMS Hospital
      const walkTransfer = getWalkingTransfer('PIMS Metro Station', 'PIMS Hospital');
      
      if (walkTransfer.required) {
        console.log(`✅ Walking transfer available: ${walkTransfer.time} min, ${walkTransfer.distance}m`);
        
        // Now search ALL routes from PIMS Hospital to destination
        const onwardRoutes = busRoutes.filter(route => 
          route.stops.includes('PIMS Hospital') && route.stops.includes(to)
        );
        
        console.log(`Found ${onwardRoutes.length} onward routes from PIMS Hospital to ${to}`);
        
        // Only proceed if there are actual onward routes available
        if (onwardRoutes.length > 0) {
          // Create route combinations for each onward route found
          onwardRoutes.forEach(secondRoute => {
            const fromIndex = firstRoute.stops.indexOf(from);
            const toMetroIndex = firstRoute.stops.indexOf('PIMS Metro Station');
            const fromHospitalIndex = secondRoute.stops.indexOf('PIMS Hospital');
            const toDestinationIndex = secondRoute.stops.indexOf(to);
            
            if (fromIndex !== -1 && toMetroIndex !== -1 && fromHospitalIndex !== -1 && toDestinationIndex !== -1) {
              const firstSegmentStops = firstRoute.stops.slice(fromIndex, toMetroIndex + 1);
              const secondSegmentStops = secondRoute.stops.slice(fromHospitalIndex, toDestinationIndex + 1);
              
              const combinedRoute = {
                direct: false,
                routes: [
                  {
                    busId: firstRoute.id,
                    busName: firstRoute.name,
                    from: from,
                    to: 'PIMS Metro Station',
                    stops: firstSegmentStops,
                    color: firstRoute.color,
                    type: firstRoute.type
                  },
                  {
                    busId: secondRoute.id,
                    busName: secondRoute.name,
                    from: 'PIMS Hospital',
                    to: to,
                    stops: secondSegmentStops,
                    color: secondRoute.color,
                    type: secondRoute.type,
                    walkingTransferRequired: true,
                    walkingTransferFrom: 'PIMS Metro Station',
                    walkingTransferTo: 'PIMS Hospital',
                    walkingTime: walkTransfer.time,
                    walkingDistance: walkTransfer.distance
                  }
                ],
                totalStops: firstSegmentStops.length + secondSegmentStops.length - 2,
                transferCount: 1,
                walkingTransfer: true
              };
              
              foundRoutes.push(combinedRoute);
              console.log(`✅ Added combination route: ${firstRoute.name} → [WALK] → ${secondRoute.name}`);
            }
          });
        }
      }
    });
  }
  
  // Sort routes by preference: fewer total stops first, then by route type priority
  foundRoutes.sort((a, b) => {
    // First priority: fewer total stops
    if (a.totalStops !== b.totalStops) {
      return a.totalStops - b.totalStops;
    }
    
    // Second priority: BRT routes first
    const aHasBRT = a.routes.some(r => r.type === 'BRT');
    const bHasBRT = b.routes.some(r => r.type === 'BRT');
    
    if (aHasBRT && !bHasBRT) return -1;
    if (!aHasBRT && bHasBRT) return 1;
    
    return 0;
  });
  
  console.log(`🎯 Total routes found via PIMS walking transfer: ${foundRoutes.length}`);
  
  return foundRoutes;
};

// Find routes with multiple transfers (up to 4 transfers)
export const findMultiTransferRoutes = (from: string, to: string, busRoutes: any[], maxTransfers: number = 4) => {
  console.log(`🔄 Searching for multi-transfer routes from ${from} to ${to} with up to ${maxTransfers} transfers...`);
  
  const foundRoutes: any[] = [];
  
  // Find all routes from the starting point
  const startingRoutes = busRoutes.filter(route => route.stops.includes(from));
  
  // For each starting route, find all possible transfer combinations
  for (const startRoute of startingRoutes) {
    const startIndex = startRoute.stops.indexOf(from);
    
    // Try each stop on this route as a potential transfer point
    for (let i = startIndex + 1; i < startRoute.stops.length; i++) {
      const transferStop = startRoute.stops[i];
      
      // Find connecting routes from this transfer stop
      const connectingRoutes = busRoutes.filter(route => 
        route.stops.includes(transferStop) && 
        route.stops.includes(to) &&
        route.id !== startRoute.id
      );
      
      for (const connectRoute of connectingRoutes) {
        const transferIndex = connectRoute.stops.indexOf(transferStop);
        const destinationIndex = connectRoute.stops.indexOf(to);
        
        if (transferIndex !== -1 && destinationIndex !== -1) {
          const firstSegmentStops = startRoute.stops.slice(startIndex, i + 1);
          const secondSegmentStops = connectRoute.stops.slice(transferIndex, destinationIndex + 1);
          
          const combinedRoute = {
            direct: false,
            routes: [
              {
                busId: startRoute.id,
                busName: startRoute.name,
                from: from,
                to: transferStop,
                stops: firstSegmentStops,
                color: startRoute.color,
                type: startRoute.type
              },
              {
                busId: connectRoute.id,
                busName: connectRoute.name,
                from: transferStop,
                to: to,
                stops: secondSegmentStops,
                color: connectRoute.color,
                type: connectRoute.type
              }
            ],
            totalStops: firstSegmentStops.length + secondSegmentStops.length - 2,
            transferCount: 1,
            walkingTransfer: false
          };
          
          foundRoutes.push(combinedRoute);
        }
      }
      
      // For 3+ transfer routes, recursively find more connections
      if (maxTransfers > 1) {
        const intermediateRoutes = findIntermediateTransferRoutes(transferStop, to, busRoutes, maxTransfers - 1, [startRoute.id]);
        
        for (const intermediateRoute of intermediateRoutes) {
          const firstSegmentStops = startRoute.stops.slice(startIndex, i + 1);
          
          const combinedRoute = {
            direct: false,
            routes: [
              {
                busId: startRoute.id,
                busName: startRoute.name,
                from: from,
                to: transferStop,
                stops: firstSegmentStops,
                color: startRoute.color,
                type: startRoute.type
              },
              ...intermediateRoute.routes
            ],
            totalStops: firstSegmentStops.length + intermediateRoute.totalStops - 1,
            transferCount: intermediateRoute.transferCount + 1,
            walkingTransfer: false
          };
          
          foundRoutes.push(combinedRoute);
        }
      }
    }
  }
  
  // Sort by total stops and transfer count
  foundRoutes.sort((a, b) => {
    if (a.totalStops !== b.totalStops) {
      return a.totalStops - b.totalStops;
    }
    return a.transferCount - b.transferCount;
  });
  
  console.log(`🎯 Found ${foundRoutes.length} multi-transfer routes`);
  return foundRoutes;
};

// Helper function to find intermediate transfer routes
const findIntermediateTransferRoutes = (from: string, to: string, busRoutes: any[], maxTransfers: number, usedRouteIds: string[]): any[] => {
  if (maxTransfers <= 0) return [];
  
  const foundRoutes: any[] = [];
  const startingRoutes = busRoutes.filter(route => 
    route.stops.includes(from) && 
    !usedRouteIds.includes(route.id)
  );
  
  for (const startRoute of startingRoutes) {
    const startIndex = startRoute.stops.indexOf(from);
    
    // Direct connection to destination
    if (startRoute.stops.includes(to)) {
      const destinationIndex = startRoute.stops.indexOf(to);
      const segmentStops = startRoute.stops.slice(startIndex, destinationIndex + 1);
      
      foundRoutes.push({
        routes: [{
          busId: startRoute.id,
          busName: startRoute.name,
          from: from,
          to: to,
          stops: segmentStops,
          color: startRoute.color,
          type: startRoute.type
        }],
        totalStops: segmentStops.length - 1,
        transferCount: 0
      });
    }
    
    // Find further transfers
    if (maxTransfers > 1) {
      for (let i = startIndex + 1; i < startRoute.stops.length; i++) {
        const transferStop = startRoute.stops[i];
        const nextRoutes = findIntermediateTransferRoutes(transferStop, to, busRoutes, maxTransfers - 1, [...usedRouteIds, startRoute.id]);
        
        for (const nextRoute of nextRoutes) {
          const segmentStops = startRoute.stops.slice(startIndex, i + 1);
          
          foundRoutes.push({
            routes: [{
              busId: startRoute.id,
              busName: startRoute.name,
              from: from,
              to: transferStop,
              stops: segmentStops,
              color: startRoute.color,
              type: startRoute.type
            }, ...nextRoute.routes],
            totalStops: segmentStops.length + nextRoute.totalStops - 1,
            transferCount: nextRoute.transferCount + 1
          });
        }
      }
    }
  }
  
  return foundRoutes;
};

// Find PIMS walking transfer routes
export const findPimsWalkingTransferRoutes = (from: string, to: string, busRoutes: any[]) => {
  const walkingTransfer = getWalkingTransfer(from, to);
  if (!walkingTransfer.required) {
    return [];
  }

  const pimsHospital = 'PIMS Hospital';
  const pimsMetroStation = 'PIMS Metro Station';

  // Determine the walking direction based on the 'from' stop
  const walkFrom = from.toLowerCase().includes('pims hospital') ? pimsHospital : pimsMetroStation;
  const walkTo = from.toLowerCase().includes('pims hospital') ? pimsMetroStation : pimsHospital;

  // Find routes from the starting point to the walking transfer point
  const routesToTransferPoint = busRoutes.filter(route =>
    route.stops.includes(from) && route.stops.includes(walkFrom)
  );

  // Find routes from the walking transfer destination to the final destination
  const routesFromTransferPoint = busRoutes.filter(route =>
    route.stops.includes(walkTo) && route.stops.includes(to)
  );

  const combinedRoutes = [];

  for (const routeToTransfer of routesToTransferPoint) {
    for (const routeFromTransfer of routesFromTransferPoint) {
      // Create a combined route object
      combinedRoutes.push({
        direct: false,
        routes: [
          routeToTransfer,
          {
            from: walkTo,
            to: to,
            stops: routeFromTransfer.stops,
            busName: routeFromTransfer.name,
            busId: routeFromTransfer.id,
            color: routeFromTransfer.color
          }
        ],
        walkingTransfer: true,
        walkingTransferFrom: walkFrom,
        walkingTransferTo: walkTo,
        walkingTime: walkingTransfer.time,
        walkingDistance: walkingTransfer.distance
      });
    }
  }

  return combinedRoutes;
};

// Find all nearby transfer hubs within a reasonable walking distance
export const findAllNearbyTransfers = (from: string): NearbyTransferHub[] => {
  const transferHubs = [
    { to: 'PIMS Hospital', distanceMeters: 450 },
    { to: 'PIMS Metro Station', distanceMeters: 600 },
    { to: 'Shaheen Chowk', distanceMeters: 700 },
    { to: 'Kuri Road', distanceMeters: 500 },
    { to: 'Faizabad Metro Station', distanceMeters: 900 },
  ];
  
  const nearbyHubs = transferHubs.map(hub => {
    const walkingTime = Math.round(hub.distanceMeters / 1.4 / 60); // meters per second (average walking speed)
    return { ...hub, walkingTime };
  }).filter(hub => hub.walkingTime <= 15); // Limit to 15 minutes walking
  
  return nearbyHubs;
};

// Suggest a walkable route option to a major transfer hub
export const suggestWalkableRouteOption = (from: string, to: string, availableRoutes: any[]): WalkableRouteOption | null => {
  const majorHubs = [
    'PIMS Hospital',
    'PIMS Metro Station',
    'Faizabad Metro Station',
    'Kuri Road',
    'Shaheen Chowk'
  ];
  
  for (const hub of majorHubs) {
    const walkingTransfer = getWalkingTransfer(from, hub);
    
    if (walkingTransfer.required) {
      const onwardRoutes = availableRoutes.filter(route => route.stops.includes(hub) && route.stops.includes(to));
      
      if (onwardRoutes.length > 0) {
        return {
          walkToHub: {
            hub: hub,
            distanceMeters: walkingTransfer.distance,
            walkingTime: walkingTransfer.time
          },
          routes: onwardRoutes
        };
      }
    }
  }
  
  return null;
};

// Check if a route is a bus route
export const isCategoryBusRoute = (route: any) => {
  if (!route || !route.routes || route.routes.length === 0) return false;
  
  return route.routes.every((r: any) => r.type !== 'BRT');
};

// Major transfer hubs
export const majorTransferHubs = [
  'PIMS Hospital',
  'PIMS Metro Station',
  'Faizabad Metro Station',
  'Kuri Road',
  'Shaheen Chowk'
];

// Get walking connection for a route - Updated with correct return type
export const getWalkingConnectionForRoute = (route: any, destination: string): WalkingConnection => {
  const walkTo = suggestWalkableDestination(route.to, destination);
  
  if (walkTo) {
    const walkingTransferData = getWalkingTransfer(route.to, walkTo);
    
    return {
      canWalk: true,
      walkFrom: route.to,
      walkTo: walkTo,
      walkingTime: walkingTransferData.time,
      walkingDistance: walkingTransferData.distance
    };
  }
  
  return {
    canWalk: false,
    walkFrom: null,
    walkTo: null,
    walkingTime: 0,
    walkingDistance: 0
  };
};

// Suggest a walkable destination
export const suggestWalkableDestination = (from: string, destination: string): string | null => {
  const nearbyDestinations = [
    { to: 'PIMS Hospital', distanceMeters: 450 },
    { to: 'PIMS Metro Station', distanceMeters: 600 },
    { to: 'Shaheen Chowk', distanceMeters: 700 },
    { to: 'Kuri Road', distanceMeters: 500 },
    { to: 'Faizabad Metro Station', distanceMeters: 900 },
  ];
  
  const walkableDestination = nearbyDestinations.find(dest => dest.to.toLowerCase().includes(destination.toLowerCase()));
  
  return walkableDestination ? walkableDestination.to : null;
};

// Get onward routes from a walking destination
export const getOnwardRoutesFromWalkDestination = (walkTo: string, destination: string, busRoutes: BusRoute[]): BusRoute[] => {
  return busRoutes.filter(route => route.stops.includes(walkTo) && route.stops.includes(destination));
};
