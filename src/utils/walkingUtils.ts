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

// Get walking transfer - ONLY between PIMS Hospital and PIMS Metro Station
export const getWalkingTransfer = (from: string, to: string): WalkingTransfer => {
  const fromLower = from.toLowerCase();
  const toLower = to.toLowerCase();
  
  if (
    (fromLower.includes('pims hospital') && toLower.includes('pims metro station')) ||
    (fromLower.includes('pims metro station') && toLower.includes('pims hospital'))
  ) {
    const { distance, time } = getWalkingTransferData(from, to);
    return { from, to, distance, time, required: true };
  }
  return { from, to, distance: 0, time: 0, required: false };
};

// Enhanced function to find routes via PIMS walking transfer - ONLY suggest if onward routes exist
export const findRoutesViaPimsWalkingTransfer = (from: string, to: string, busRoutes: any[]) => {
  console.log(`🚶‍♂️ Checking for PIMS walking transfer routes from ${from} to ${to}...`);
  
  const foundRoutes: any[] = [];
  
  // First, check routes TO PIMS Hospital from the starting point
  const routesToPimsHospital = busRoutes.filter(route => 
    route.stops.includes(from) && route.stops.includes('PIMS Hospital')
  );
  
  if (routesToPimsHospital.length > 0) {
    console.log(`Found ${routesToPimsHospital.length} routes to PIMS Hospital from ${from}`);
    
    // Check if there are ANY onward routes from PIMS Metro Station to destination
    const onwardRoutesFromMetro = busRoutes.filter(route => 
      route.stops.includes('PIMS Metro Station') && route.stops.includes(to)
    );
    
    console.log(`Found ${onwardRoutesFromMetro.length} onward routes from PIMS Metro Station to ${to}`);
    
    // ONLY suggest walking transfer if onward routes exist
    if (onwardRoutesFromMetro.length > 0) {
      routesToPimsHospital.forEach(firstRoute => {
        const walkTransfer = getWalkingTransfer('PIMS Hospital', 'PIMS Metro Station');
        
        onwardRoutesFromMetro.forEach(secondRoute => {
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
            console.log(`✅ Added walking transfer route: ${firstRoute.name} → [WALK] → ${secondRoute.name}`);
          }
        });
      });
    }
  }
  
  // Check routes TO PIMS Metro Station from the starting point
  const routesToPimsMetro = busRoutes.filter(route => 
    route.stops.includes(from) && route.stops.includes('PIMS Metro Station')
  );
  
  if (routesToPimsMetro.length > 0) {
    console.log(`Found ${routesToPimsMetro.length} routes to PIMS Metro Station from ${from}`);
    
    // Check if there are ANY onward routes from PIMS Hospital to destination
    const onwardRoutesFromHospital = busRoutes.filter(route => 
      route.stops.includes('PIMS Hospital') && route.stops.includes(to)
    );
    
    console.log(`Found ${onwardRoutesFromHospital.length} onward routes from PIMS Hospital to ${to}`);
    
    // ONLY suggest walking transfer if onward routes exist
    if (onwardRoutesFromHospital.length > 0) {
      routesToPimsMetro.forEach(firstRoute => {
        const walkTransfer = getWalkingTransfer('PIMS Metro Station', 'PIMS Hospital');
        
        onwardRoutesFromHospital.forEach(secondRoute => {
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
            console.log(`✅ Added walking transfer route: ${firstRoute.name} → [WALK] → ${secondRoute.name}`);
          }
        });
      });
    }
  }
  
  // Sort routes by preference: fewer total stops first, then by route type priority
  foundRoutes.sort((a, b) => {
    if (a.totalStops !== b.totalStops) {
      return a.totalStops - b.totalStops;
    }
    
    const aHasBRT = a.routes.some(r => r.type === 'BRT');
    const bHasBRT = b.routes.some(r => r.type === 'BRT');
    
    if (aHasBRT && !bHasBRT) return -1;
    if (!aHasBRT && bHasBRT) return 1;
    
    return 0;
  });
  
  console.log(`🎯 Total PIMS walking transfer routes found: ${foundRoutes.length}`);
  return foundRoutes;
};

// Enhanced multi-transfer route finder - up to 4 transfers, all bus types
export const findMultiTransferRoutes = (from: string, to: string, busRoutes: any[], maxTransfers: number = 4) => {
  console.log(`🔄 Searching for multi-transfer routes from ${from} to ${to} with up to ${maxTransfers} transfers...`);
  
  const foundRoutes: any[] = [];
  const startingRoutes = busRoutes.filter(route => route.stops.includes(from));
  
  for (const startRoute of startingRoutes) {
    const startIndex = startRoute.stops.indexOf(from);
    
    // Try each stop on this route as a potential transfer point
    for (let i = startIndex + 1; i < startRoute.stops.length; i++) {
      const transferStop = startRoute.stops[i];
      
      // Find connecting routes from this transfer stop (including all bus types)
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

// Suggest a walkable route option to a major transfer hub - ONLY if onward routes exist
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
      // Check if there are actual onward routes from this hub
      const onwardRoutes = availableRoutes.filter(route => route.stops && route.stops.includes(hub) && route.stops.includes(to));
      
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
      canWalk: walkingTransferData.required,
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

// Suggest a walkable destination - ONLY PIMS transfers
export const suggestWalkableDestination = (from: string, destination: string): string | null => {
  const fromLower = from.toLowerCase();
  
  // Only suggest walking between PIMS Hospital and PIMS Metro Station
  if (fromLower.includes('pims hospital')) {
    return 'PIMS Metro Station';
  } else if (fromLower.includes('pims metro station')) {
    return 'PIMS Hospital';
  }
  
  return null;
};

// Get onward routes from a walking destination
export const getOnwardRoutesFromWalkDestination = (walkTo: string, destination: string, busRoutes: BusRoute[]): BusRoute[] => {
  return busRoutes.filter(route => route.stops.includes(walkTo) && route.stops.includes(destination));
};
