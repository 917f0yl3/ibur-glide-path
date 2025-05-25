
// Walking transfer utility functions

// Map of nearby stops that require walking between them - ONLY PIMS connections
export const nearbyTransfers = new Map<string, {to: string, distanceMeters: number}>([
  // PIMS connections - Bidirectional walking transfers
  ['PIMS Hospital', {to: 'PIMS Metro Station', distanceMeters: 650}],
  ['PIMS Metro Station', {to: 'PIMS Hospital', distanceMeters: 650}],
]);

// Define major transfer hubs - stops with many route intersections
export const majorTransferHubs = [
  'PIMS Metro Station', 
  'PIMS Hospital'
];

// Specific buses that stop at PIMS Hospital
export const pimsHospitalBuses = [
  'FR-03A', 'FR-04', 'FR-06', 'FR-07', 'FR-08A', 'FR-08C', 'Blue Lines'
];

// BRT Routes to specifically check for
export const brtRoutes = [
  'Red Line', 'Orange Line', 'Blue Line', 'Green Line'
];

// Calculate walking time in minutes based on distance in meters
// Average walking speed is about 5 km/h or ~83 meters per minute
export const calculateWalkingTime = (distanceMeters: number): number => {
  const walkingSpeedMetersPerMinute = 83;
  return Math.ceil(distanceMeters / walkingSpeedMetersPerMinute);
};

// Check if two stops require walking between them and get details
export const getWalkingTransfer = (fromStop: string, toStop: string): 
  { required: boolean; distance: number; time: number } => {
  
  const transfer = nearbyTransfers.get(fromStop);
  
  if (transfer && transfer.to === toStop) {
    const time = calculateWalkingTime(transfer.distanceMeters);
    return {
      required: true,
      distance: transfer.distanceMeters,
      time
    };
  }
  
  return {
    required: false,
    distance: 0,
    time: 0
  };
};

// Helper: Check if a stop is one of the PIMS stops
export const isPimsStop = (stop: string): boolean => {
  return stop === 'PIMS Hospital' || stop === 'PIMS Metro Station';
};

// Helper: Get the other PIMS stop from the current one
export const getPimsWalkDestination = (stop: string): string | null => {
  if (stop === 'PIMS Hospital') return 'PIMS Metro Station';
  if (stop === 'PIMS Metro Station') return 'PIMS Hospital';
  return null;
};

// Check if a bus route is one of the specific PIMS Hospital buses
export const isPimsHospitalBus = (busRoute: any): boolean => {
  if (!busRoute || !busRoute.name) return false;
  
  const routeName = busRoute.name.toUpperCase();
  return pimsHospitalBuses.some(busName => 
    routeName.includes(busName.toUpperCase()) || busName.toUpperCase().includes(routeName)
  );
};

// Check if a bus route is a BRT route
export const isBrtRoute = (busRoute: any): boolean => {
  if (!busRoute || !busRoute.name) return false;
  
  const routeName = busRoute.name.toUpperCase();
  return brtRoutes.some(brtName => 
    routeName.includes(brtName.toUpperCase()) || brtName.toUpperCase().includes(routeName)
  );
};

// Is bus route from specific category (FR, BRT, Shuttle) OR PIMS Hospital buses
export const isCategoryBusRoute = (busRoute: any): boolean => {
  if (!busRoute || !busRoute.name) return false;
  
  const routeName = busRoute.name.toUpperCase();
  return routeName.includes('FR') || // Feeder Routes
         routeName.includes('BRT') || // BRT Routes
         routeName.includes('SHUTTLE') || // Shuttle Services
         isPimsHospitalBus(busRoute) || // PIMS Hospital specific buses
         isBrtRoute(busRoute); // BRT Lines specifically
};

// CREATE WALKING ROUTE AS ACTUAL ROUTE - This is the key function
export const createPimsWalkingRoute = (fromStop: string, toStop: string): any | null => {
  if (!isPimsStop(fromStop) || !isPimsStop(toStop)) return null;
  
  const walkingTransfer = getWalkingTransfer(fromStop, toStop);
  if (!walkingTransfer.required) return null;
  
  return {
    direct: true,
    routes: [
      {
        type: 'walk',
        busId: 'walking',
        busName: `Walk ${walkingTransfer.time} min`,
        from: fromStop,
        to: toStop,
        stops: [fromStop, toStop],
        distanceMeters: walkingTransfer.distance,
        walkingTime: walkingTransfer.time,
        color: '#3B82F6'
      }
    ],
    walkSegments: 1,
    busSegments: 0,
    totalWalkingDistance: walkingTransfer.distance,
    totalWalkingTime: walkingTransfer.time
  };
};

// Find routes that include walking + bus combination
export const findPimsWalkingTransferRoutes = (
  fromStop: string,
  toStop: string,
  availableRoutes: any[]
): any[] => {
  const routes: any[] = [];
  
  console.log(`Checking PIMS walking transfer routes from ${fromStop} to ${toStop}`);
  
  // Case 1: Direct walking between PIMS stops
  if (isPimsStop(fromStop) && isPimsStop(toStop)) {
    const walkingRoute = createPimsWalkingRoute(fromStop, toStop);
    if (walkingRoute) {
      routes.push(walkingRoute);
      return routes;
    }
  }
  
  // Case 2: Starting from PIMS stop - walk to other PIMS stop then take bus
  if (isPimsStop(fromStop)) {
    const walkDestination = getPimsWalkDestination(fromStop);
    
    if (walkDestination) {
      const walkingTransfer = getWalkingTransfer(fromStop, walkDestination);
      
      if (walkingTransfer.required) {
        console.log(`Walking transfer available: ${walkingTransfer.time} min to ${walkDestination}`);
        
        // Find buses from the walk destination to the final destination
        const routesFromTransferStop = availableRoutes.filter(route => {
          if (!route.stops.includes(walkDestination) || !route.stops.includes(toStop)) {
            return false;
          }
          
          const isPimsHospitalRoute = isPimsHospitalBus(route);
          const isCategoryRoute = isCategoryBusRoute(route);
          const validRouteOrder = route.stops.indexOf(toStop) > route.stops.indexOf(walkDestination);
          
          return isPimsHospitalRoute || isCategoryRoute || validRouteOrder;
        });
        
        // Convert each route to walking + bus combination
        routesFromTransferStop.forEach(route => {
          routes.push({
            direct: false,
            routes: [
              {
                type: 'walk',
                busId: 'walking',
                busName: `Walk ${walkingTransfer.time} min`,
                from: fromStop,
                to: walkDestination,
                stops: [fromStop, walkDestination],
                distanceMeters: walkingTransfer.distance,
                walkingTime: walkingTransfer.time,
                color: '#3B82F6'
              },
              {
                busId: route.id,
                busName: route.name,
                from: walkDestination,
                to: toStop,
                stops: route.stops.slice(
                  route.stops.indexOf(walkDestination),
                  route.stops.indexOf(toStop) + 1
                ),
                color: route.color
              }
            ],
            walkSegments: 1,
            busSegments: 1,
            totalWalkingDistance: walkingTransfer.distance,
            totalWalkingTime: walkingTransfer.time
          });
        });
      }
    }
  }
  
  // Case 3: NOT starting from PIMS but destination requires PIMS transfer
  // Find routes that go from origin to PIMS Hospital, then walk to PIMS Metro, then continue
  if (!isPimsStop(fromStop)) {
    console.log(`Checking routes via PIMS Hospital from ${fromStop} to ${toStop}`);
    
    // Find routes that go from origin to PIMS Hospital
    const routesToPimsHospital = availableRoutes.filter(route => {
      if (!route.stops.includes(fromStop) || !route.stops.includes('PIMS Hospital')) {
        return false;
      }
      
      // Check if PIMS Hospital comes after the starting point
      const fromIndex = route.stops.indexOf(fromStop);
      const pimsIndex = route.stops.indexOf('PIMS Hospital');
      
      return pimsIndex > fromIndex;
    });
    
    console.log(`Found ${routesToPimsHospital.length} routes to PIMS Hospital`);
    
    // For each route to PIMS Hospital, check if we can walk to Metro and continue
    routesToPimsHospital.forEach(routeToPims => {
      const walkingTransfer = getWalkingTransfer('PIMS Hospital', 'PIMS Metro Station');
      
      if (walkingTransfer.required) {
        // Find routes from PIMS Metro Station to final destination
        const routesFromMetro = availableRoutes.filter(route => {
          if (!route.stops.includes('PIMS Metro Station') || !route.stops.includes(toStop)) {
            return false;
          }
          
          const metroIndex = route.stops.indexOf('PIMS Metro Station');
          const destIndex = route.stops.indexOf(toStop);
          
          return destIndex > metroIndex;
        });
        
        // Create bus + walk + bus combinations
        routesFromMetro.forEach(routeFromMetro => {
          routes.push({
            direct: false,
            routes: [
              {
                busId: routeToPims.id,
                busName: routeToPims.name,
                from: fromStop,
                to: 'PIMS Hospital',
                stops: routeToPims.stops.slice(
                  routeToPims.stops.indexOf(fromStop),
                  routeToPims.stops.indexOf('PIMS Hospital') + 1
                ),
                color: routeToPims.color
              },
              {
                type: 'walk',
                busId: 'walking',
                busName: `Walk ${walkingTransfer.time} min`,
                from: 'PIMS Hospital',
                to: 'PIMS Metro Station',
                stops: ['PIMS Hospital', 'PIMS Metro Station'],
                distanceMeters: walkingTransfer.distance,
                walkingTime: walkingTransfer.time,
                color: '#3B82F6'
              },
              {
                busId: routeFromMetro.id,
                busName: routeFromMetro.name,
                from: 'PIMS Metro Station',
                to: toStop,
                stops: routeFromMetro.stops.slice(
                  routeFromMetro.stops.indexOf('PIMS Metro Station'),
                  routeFromMetro.stops.indexOf(toStop) + 1
                ),
                color: routeFromMetro.color
              }
            ],
            walkSegments: 1,
            busSegments: 2,
            totalWalkingDistance: walkingTransfer.distance,
            totalWalkingTime: walkingTransfer.time
          });
        });
      }
    });
    
    // Also check if destination is PIMS Metro Station - can go to PIMS Hospital and walk
    if (toStop === 'PIMS Metro Station') {
      console.log(`Checking routes to PIMS Hospital with walking to Metro Station`);
      
      routesToPimsHospital.forEach(routeToPims => {
        const walkingTransfer = getWalkingTransfer('PIMS Hospital', 'PIMS Metro Station');
        
        if (walkingTransfer.required) {
          routes.push({
            direct: false,
            routes: [
              {
                busId: routeToPims.id,
                busName: routeToPims.name,
                from: fromStop,
                to: 'PIMS Hospital',
                stops: routeToPims.stops.slice(
                  routeToPims.stops.indexOf(fromStop),
                  routeToPims.stops.indexOf('PIMS Hospital') + 1
                ),
                color: routeToPims.color
              },
              {
                type: 'walk',
                busId: 'walking',
                busName: `Walk ${walkingTransfer.time} min`,
                from: 'PIMS Hospital',
                to: 'PIMS Metro Station',
                stops: ['PIMS Hospital', 'PIMS Metro Station'],
                distanceMeters: walkingTransfer.distance,
                walkingTime: walkingTransfer.time,
                color: '#3B82F6'
              }
            ],
            walkSegments: 1,
            busSegments: 1,
            totalWalkingDistance: walkingTransfer.distance,
            totalWalkingTime: walkingTransfer.time
          });
        }
      });
    }
  }
  
  // Sort: prioritize fewer transfers, then PIMS Hospital buses, then category routes
  return routes.sort((a, b) => {
    // Prioritize fewer bus segments
    if (a.busSegments !== b.busSegments) {
      return a.busSegments - b.busSegments;
    }
    
    // If same number of segments, prioritize PIMS Hospital buses
    if (a.busSegments > 0 && b.busSegments > 0) {
      const aHasPimsHospitalBus = a.routes.some((r: any) => r.type !== 'walk' && isPimsHospitalBus(r));
      const bHasPimsHospitalBus = b.routes.some((r: any) => r.type !== 'walk' && isPimsHospitalBus(r));
      
      if (aHasPimsHospitalBus && !bHasPimsHospitalBus) return -1;
      if (!aHasPimsHospitalBus && bHasPimsHospitalBus) return 1;
      
      const aHasCategoryRoute = a.routes.some((r: any) => r.type !== 'walk' && isCategoryBusRoute(r));
      const bHasCategoryRoute = b.routes.some((r: any) => r.type !== 'walk' && isCategoryBusRoute(r));
      
      if (aHasCategoryRoute && !bHasCategoryRoute) return -1;
      if (!aHasCategoryRoute && bHasCategoryRoute) return 1;
    }
    
    return 0;
  });
};

// Find all possible nearby walking transfers for a stop
export const findAllNearbyTransfers = (fromStop: string): Array<{to: string, distanceMeters: number, walkingTime: number}> => {
  const nearbyOptions: Array<{to: string, distanceMeters: number, walkingTime: number}> = [];
  
  // Check all entries in nearbyTransfers - only PIMS transfers
  nearbyTransfers.forEach((transfer, stop) => {
    if (stop === fromStop) {
      // Add to nearby options with walking time
      nearbyOptions.push({
        to: transfer.to,
        distanceMeters: transfer.distanceMeters,
        walkingTime: calculateWalkingTime(transfer.distanceMeters)
      });
    }
  });
  
  return nearbyOptions;
};

// Check if a stop is a major transfer hub
export const isMajorTransferHub = (stop: string): boolean => {
  return majorTransferHubs.includes(stop);
};

// Suggest walkable route option function for RouteDisplay.tsx
export const suggestWalkableRouteOption = (
  fromStop: string,
  toStop: string,
  availableRoutes: any[]
): { walkToHub: { hub: string; distanceMeters: number; walkingTime: number }; routes: any[] } | null => {
  // Only consider PIMS transfers
  if (!isPimsStop(fromStop)) {
    return null;
  }
  
  // Get the walking transfer destination
  const walkDestination = getPimsWalkDestination(fromStop);
  
  if (!walkDestination) {
    return null;
  }
  
  const walkingTransfer = getWalkingTransfer(fromStop, walkDestination);
  
  if (!walkingTransfer.required) {
    return null;
  }
  
  // Find buses from the walk destination to the final destination
  // Specifically prioritize PIMS Hospital buses, FR Buses, BRT Routes, and Shuttle Services
  const routesFromTransferStop = availableRoutes.filter(route => {
    // Must include both transfer point and destination
    if (!route.stops.includes(walkDestination) || !route.stops.includes(toStop)) {
      return false;
    }
    
    // Special handling for PIMS Hospital buses and category routes (prioritize these)
    const isPimsHospitalRoute = isPimsHospitalBus(route);
    const isCategoryRoute = isCategoryBusRoute(route);
    
    // For regular routes, destination should be after transfer point
    const validRouteOrder = route.stops.indexOf(toStop) > route.stops.indexOf(walkDestination);
    
    // Either must be a PIMS Hospital bus, category route OR must have valid route order
    return isPimsHospitalRoute || isCategoryRoute || validRouteOrder;
  });
  
  if (routesFromTransferStop.length === 0) {
    return null;
  }
  
  // Prioritize PIMS Hospital buses and category routes in the returned list
  const sortedRoutes = [...routesFromTransferStop].sort((a, b) => {
    const aIsPimsHospital = isPimsHospitalBus(a) ? 1 : 0;
    const bIsPimsHospital = isPimsHospitalBus(b) ? 1 : 0;
    
    if (aIsPimsHospital !== bIsPimsHospital) {
      return bIsPimsHospital - aIsPimsHospital; // PIMS Hospital buses first
    }
    
    const aIsCategoryRoute = isCategoryBusRoute(a) ? 1 : 0;
    const bIsCategoryRoute = isCategoryBusRoute(b) ? 1 : 0;
    return bIsCategoryRoute - aIsCategoryRoute; // Sort category routes next
  });
  
  return {
    walkToHub: {
      hub: walkDestination,
      distanceMeters: walkingTransfer.distance,
      walkingTime: walkingTransfer.time
    },
    routes: sortedRoutes
  };
};

// NEW: Check if a bus route stops at a PIMS location and can connect via walking
export const getWalkingConnectionForRoute = (route: any, destinationStop: string): {
  canWalk: boolean;
  walkFrom?: string;
  walkTo?: string;
  walkingTime?: number;
  walkingDistance?: number;
  hasOnwardConnections?: boolean;
} => {
  if (!route || !route.stops) return { canWalk: false };
  
  // Check if route stops at PIMS Hospital and destination is not PIMS Metro
  if (route.stops.includes('PIMS Hospital') && destinationStop !== 'PIMS Metro Station') {
    const walkingTransfer = getWalkingTransfer('PIMS Hospital', 'PIMS Metro Station');
    
    if (walkingTransfer.required) {
      return {
        canWalk: true,
        walkFrom: 'PIMS Hospital',
        walkTo: 'PIMS Metro Station',
        walkingTime: walkingTransfer.time,
        walkingDistance: walkingTransfer.distance,
        hasOnwardConnections: true
      };
    }
  }
  
  // Check if route stops at PIMS Metro and destination is not PIMS Hospital
  if (route.stops.includes('PIMS Metro Station') && destinationStop !== 'PIMS Hospital') {
    const walkingTransfer = getWalkingTransfer('PIMS Metro Station', 'PIMS Hospital');
    
    if (walkingTransfer.required) {
      return {
        canWalk: true,
        walkFrom: 'PIMS Metro Station',
        walkTo: 'PIMS Hospital',
        walkingTime: walkingTransfer.time,
        walkingDistance: walkingTransfer.distance,
        hasOnwardConnections: true
      };
    }
  }
  
  return { canWalk: false };
};

// NEW: Get available onward routes from a walking destination
export const getOnwardRoutesFromWalkDestination = (
  walkDestination: string, 
  finalDestination: string, 
  availableRoutes: any[]
): any[] => {
  return availableRoutes.filter(route => {
    if (!route.stops.includes(walkDestination) || !route.stops.includes(finalDestination)) {
      return false;
    }
    
    const walkDestIndex = route.stops.indexOf(walkDestination);
    const finalDestIndex = route.stops.indexOf(finalDestination);
    
    // Final destination should come after walk destination
    return finalDestIndex > walkDestIndex;
  });
};

// Enhanced function to find routes via PIMS walking transfers when no direct routes exist
// PRIORITY: Walking first, then search ALL available routes including BRT
export const findRoutesViaPimsWalkingTransfer = (
  fromStop: string,
  toStop: string,
  availableRoutes: any[]
): any[] => {
  const routes: any[] = [];
  
  console.log(`🚶‍♂️ PRIORITY SEARCH: Walking transfers from ${fromStop} to ${toStop}`);
  
  // PRIORITY 1: If either location is PIMS, recommend walking FIRST
  if (isPimsStop(fromStop) || isPimsStop(toStop)) {
    console.log(`🎯 PIMS location detected - prioritizing walking transfers`);
    
    // Case 1A: Starting from PIMS location - walk to other PIMS location first
    if (isPimsStop(fromStop)) {
      const walkDestination = getPimsWalkDestination(fromStop);
      if (walkDestination) {
        const walkingTransfer = getWalkingTransfer(fromStop, walkDestination);
        
        if (walkingTransfer.required) {
          console.log(`🚶‍♂️ WALKING RECOMMENDED: ${walkingTransfer.time} min to ${walkDestination}`);
          
          // Search ALL routes from walk destination - prioritize BRT and category routes
          const allRoutesFromWalkDest = availableRoutes.filter(route => {
            if (!route.stops.includes(walkDestination) || !route.stops.includes(toStop)) {
              return false;
            }
            
            const walkDestIndex = route.stops.indexOf(walkDestination);
            const finalDestIndex = route.stops.indexOf(toStop);
            
            return finalDestIndex > walkDestIndex;
          });
          
          console.log(`🚌 Found ${allRoutesFromWalkDest.length} routes from ${walkDestination} to ${toStop}`);
          
          // Create walking + bus combinations for ALL found routes
          allRoutesFromWalkDest.forEach(route => {
            routes.push({
              direct: false,
              routes: [
                {
                  type: 'walk',
                  busId: 'walking',
                  busName: `Walk ${walkingTransfer.time} min`,
                  from: fromStop,
                  to: walkDestination,
                  stops: [fromStop, walkDestination],
                  distanceMeters: walkingTransfer.distance,
                  walkingTime: walkingTransfer.time,
                  color: '#3B82F6'
                },
                {
                  busId: route.id,
                  busName: route.name,
                  from: walkDestination,
                  to: toStop,
                  stops: route.stops.slice(
                    route.stops.indexOf(walkDestination),
                    route.stops.indexOf(toStop) + 1
                  ),
                  color: route.color
                }
              ],
              walkSegments: 1,
              busSegments: 1,
              totalWalkingDistance: walkingTransfer.distance,
              totalWalkingTime: walkingTransfer.time
            });
          });
        }
      }
    }
    
    // Case 1B: Destination is PIMS location - find routes to other PIMS location + walk
    if (isPimsStop(toStop)) {
      const walkOrigin = getPimsWalkDestination(toStop);
      if (walkOrigin) {
        const walkingTransfer = getWalkingTransfer(walkOrigin, toStop);
        
        if (walkingTransfer.required) {
          console.log(`🚶‍♂️ WALKING TO DESTINATION: from ${walkOrigin} walk ${walkingTransfer.time} min to ${toStop}`);
          
          // Search ALL routes from origin to walk origin
          const allRoutesToWalkOrigin = availableRoutes.filter(route => {
            if (!route.stops.includes(fromStop) || !route.stops.includes(walkOrigin)) {
              return false;
            }
            
            const fromIndex = route.stops.indexOf(fromStop);
            const walkOriginIndex = route.stops.indexOf(walkOrigin);
            
            return walkOriginIndex > fromIndex;
          });
          
          console.log(`🚌 Found ${allRoutesToWalkOrigin.length} routes from ${fromStop} to ${walkOrigin}`);
          
          allRoutesToWalkOrigin.forEach(route => {
            routes.push({
              direct: false,
              routes: [
                {
                  busId: route.id,
                  busName: route.name,
                  from: fromStop,
                  to: walkOrigin,
                  stops: route.stops.slice(
                    route.stops.indexOf(fromStop),
                    route.stops.indexOf(walkOrigin) + 1
                  ),
                  color: route.color
                },
                {
                  type: 'walk',
                  busId: 'walking',
                  busName: `Walk ${walkingTransfer.time} min`,
                  from: walkOrigin,
                  to: toStop,
                  stops: [walkOrigin, toStop],
                  distanceMeters: walkingTransfer.distance,
                  walkingTime: walkingTransfer.time,
                  color: '#3B82F6'
                }
              ],
              walkSegments: 1,
              busSegments: 1,
              totalWalkingDistance: walkingTransfer.distance,
              totalWalkingTime: walkingTransfer.time
            });
          });
        }
      }
    }
  }
  
  // PRIORITY 2: Neither origin nor destination is PIMS - search via PIMS transfer hubs
  if (!isPimsStop(fromStop) && !isPimsStop(toStop)) {
    console.log(`🔄 TRANSFER SEARCH: Via PIMS hubs from ${fromStop} to ${toStop}`);
    
    // Try via PIMS Hospital -> walk to Metro -> continue (search ALL routes)
    const allRoutesToPimsHospital = availableRoutes.filter(route => {
      if (!route.stops.includes(fromStop) || !route.stops.includes('PIMS Hospital')) {
        return false;
      }
      
      const fromIndex = route.stops.indexOf(fromStop);
      const pimsIndex = route.stops.indexOf('PIMS Hospital');
      
      return pimsIndex > fromIndex;
    });
    
    const allRoutesFromPimsMetro = availableRoutes.filter(route => {
      if (!route.stops.includes('PIMS Metro Station') || !route.stops.includes(toStop)) {
        return false;
      }
      
      const metroIndex = route.stops.indexOf('PIMS Metro Station');
      const destIndex = route.stops.indexOf(toStop);
      
      return destIndex > metroIndex;
    });
    
    console.log(`🚌 Hospital routes: ${allRoutesToPimsHospital.length}, Metro routes: ${allRoutesFromPimsMetro.length}`);
    
    // Create ALL combinations of routes via PIMS Hospital -> Walk -> Metro
    allRoutesToPimsHospital.forEach(routeToPims => {
      allRoutesFromPimsMetro.forEach(routeFromMetro => {
        const walkingTransfer = getWalkingTransfer('PIMS Hospital', 'PIMS Metro Station');
        
        if (walkingTransfer.required) {
          routes.push({
            direct: false,
            routes: [
              {
                busId: routeToPims.id,
                busName: routeToPims.name,
                from: fromStop,
                to: 'PIMS Hospital',
                stops: routeToPims.stops.slice(
                  routeToPims.stops.indexOf(fromStop),
                  routeToPims.stops.indexOf('PIMS Hospital') + 1
                ),
                color: routeToPims.color
              },
              {
                type: 'walk',
                busId: 'walking',
                busName: `Walk ${walkingTransfer.time} min`,
                from: 'PIMS Hospital',
                to: 'PIMS Metro Station',
                stops: ['PIMS Hospital', 'PIMS Metro Station'],
                distanceMeters: walkingTransfer.distance,
                walkingTime: walkingTransfer.time,
                color: '#3B82F6'
              },
              {
                busId: routeFromMetro.id,
                busName: routeFromMetro.name,
                from: 'PIMS Metro Station',
                to: toStop,
                stops: routeFromMetro.stops.slice(
                  routeFromMetro.stops.indexOf('PIMS Metro Station'),
                  routeFromMetro.stops.indexOf(toStop) + 1
                ),
                color: routeFromMetro.color
              }
            ],
            walkSegments: 1,
            busSegments: 2,
            totalWalkingDistance: walkingTransfer.distance,
            totalWalkingTime: walkingTransfer.time
          });
        }
      });
    });
    
    // Also try via PIMS Metro -> walk to Hospital -> continue (search ALL routes)
    const allRoutesToPimsMetro = availableRoutes.filter(route => {
      if (!route.stops.includes(fromStop) || !route.stops.includes('PIMS Metro Station')) {
        return false;
      }
      
      const fromIndex = route.stops.indexOf(fromStop);
      const metroIndex = route.stops.indexOf('PIMS Metro Station');
      
      return metroIndex > fromIndex;
    });
    
    const allRoutesFromPimsHospital = availableRoutes.filter(route => {
      if (!route.stops.includes('PIMS Hospital') || !route.stops.includes(toStop)) {
        return false;
      }
      
      const hospitalIndex = route.stops.indexOf('PIMS Hospital');
      const destIndex = route.stops.indexOf(toStop);
      
      return destIndex > hospitalIndex;
    });
    
    allRoutesToPimsMetro.forEach(routeToMetro => {
      allRoutesFromPimsHospital.forEach(routeFromHospital => {
        const walkingTransfer = getWalkingTransfer('PIMS Metro Station', 'PIMS Hospital');
        
        if (walkingTransfer.required) {
          routes.push({
            direct: false,
            routes: [
              {
                busId: routeToMetro.id,
                busName: routeToMetro.name,
                from: fromStop,
                to: 'PIMS Metro Station',
                stops: routeToMetro.stops.slice(
                  routeToMetro.stops.indexOf(fromStop),
                  routeToMetro.stops.indexOf('PIMS Metro Station') + 1
                ),
                color: routeToMetro.color
              },
              {
                type: 'walk',
                busId: 'walking',
                busName: `Walk ${walkingTransfer.time} min`,
                from: 'PIMS Metro Station',
                to: 'PIMS Hospital',
                stops: ['PIMS Metro Station', 'PIMS Hospital'],
                distanceMeters: walkingTransfer.distance,
                walkingTime: walkingTransfer.time,
                color: '#3B82F6'
              },
              {
                busId: routeFromHospital.id,
                busName: routeFromHospital.name,
                from: 'PIMS Hospital',
                to: toStop,
                stops: routeFromHospital.stops.slice(
                  routeFromHospital.stops.indexOf('PIMS Hospital'),
                  routeFromHospital.stops.indexOf(toStop) + 1
                ),
                color: routeFromHospital.color
              }
            ],
            walkSegments: 1,
            busSegments: 2,
            totalWalkingDistance: walkingTransfer.distance,
            totalWalkingTime: walkingTransfer.time
          });
        }
      });
    });
  }
  
  // ENHANCED SORTING: Prioritize walking first, then BRT routes, then other categories
  const sortedRoutes = routes.sort((a, b) => {
    // 1. Prefer fewer bus segments (more walking/direct)
    if (a.busSegments !== b.busSegments) {
      return a.busSegments - b.busSegments;
    }
    
    // 2. Among routes with same bus segments, prioritize by route type
    if (a.busSegments > 0 && b.busSegments > 0) {
      // Check for BRT routes first
      const aHasBrt = a.routes.some((r: any) => r.type !== 'walk' && isBrtRoute(r));
      const bHasBrt = b.routes.some((r: any) => r.type !== 'walk' && isBrtRoute(r));
      
      if (aHasBrt && !bHasBrt) return -1;
      if (!aHasBrt && bHasBrt) return 1;
      
      // Then check for PIMS Hospital buses
      const aHasPimsHospitalBus = a.routes.some((r: any) => r.type !== 'walk' && isPimsHospitalBus(r));
      const bHasPimsHospitalBus = b.routes.some((r: any) => r.type !== 'walk' && isPimsHospitalBus(r));
      
      if (aHasPimsHospitalBus && !bHasPimsHospitalBus) return -1;
      if (!aHasPimsHospitalBus && bHasPimsHospitalBus) return 1;
      
      // Finally check for other category routes
      const aHasCategoryRoute = a.routes.some((r: any) => r.type !== 'walk' && isCategoryBusRoute(r));
      const bHasCategoryRoute = b.routes.some((r: any) => r.type !== 'walk' && isCategoryBusRoute(r));
      
      if (aHasCategoryRoute && !bHasCategoryRoute) return -1;
      if (!aHasCategoryRoute && bHasCategoryRoute) return 1;
    }
    
    return 0;
  });
  
  console.log(`✅ FOUND ${sortedRoutes.length} walking transfer routes`);
  return sortedRoutes;
};
