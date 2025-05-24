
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

// Helper: Check if a stop is one of the PIMS stops
export const isPimsStop = (stop: string): boolean => {
  return stop === 'PIMS Hospital' || stop === 'PIMS Metro Station';
};

// Helper: Get the other PIMS stop from the current one
const getPimsWalkDestination = (stop: string): string | null => {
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

// Is bus route from specific category (FR, BRT, Shuttle) OR PIMS Hospital buses
export const isCategoryBusRoute = (busRoute: any): boolean => {
  if (!busRoute || !busRoute.name) return false;
  
  const routeName = busRoute.name.toUpperCase();
  return routeName.includes('FR') || // Feeder Routes
         routeName.includes('BRT') || // BRT Routes
         routeName.includes('SHUTTLE') || // Shuttle Services
         isPimsHospitalBus(busRoute); // PIMS Hospital specific buses
};

// Helper: Get all routes that pass through a specific stop
const getRoutesThroughStop = (stop: string, routes: any[]): any[] => {
  return routes.filter(route => route.stops.includes(stop));
};

// Enhanced function to find routes after walking between PIMS stops
export const findRoutesAfterWalking = (
  fromStop: string, 
  destinationStop: string,
  availableRoutes: any[]
): any[] | null => {
  // Only consider PIMS walking transfers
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
  
  console.log(`Looking for routes from ${walkDestination} to ${destinationStop} after walking from ${fromStop}`);
  
  // Find buses from the walk destination to the final destination
  // Prioritize category routes (FR, BRT, Shuttle) and PIMS Hospital buses
  const routesFromTransferStop = availableRoutes.filter(route => {
    // Check if route passes through the walk destination
    if (!route.stops.includes(walkDestination)) return false;
    
    // Check if route passes through the final destination
    if (!route.stops.includes(destinationStop)) return false;
    
    // Special handling for checking category routes (FR, BRT, Shuttle) and PIMS buses
    const isCategoryRoute = isCategoryBusRoute(route);
    const isPimsHospitalRoute = isPimsHospitalBus(route);
    
    // Either must be a category route/PIMS bus OR must reach destination after transfer stop
    const validRouteOrder = route.stops.indexOf(destinationStop) > route.stops.indexOf(walkDestination);
    
    return isCategoryRoute || isPimsHospitalRoute || validRouteOrder;
  });
  
  console.log(`Found ${routesFromTransferStop.length} routes from ${walkDestination} to ${destinationStop}`);
  
  if (routesFromTransferStop.length === 0) {
    return null;
  }
  
  // Sort routes: prioritize PIMS Hospital buses and category routes
  const sortedRoutes = routesFromTransferStop.sort((a, b) => {
    const aIsPimsHospital = isPimsHospitalBus(a);
    const bIsPimsHospital = isPimsHospitalBus(b);
    
    if (aIsPimsHospital && !bIsPimsHospital) return -1;
    if (!aIsPimsHospital && bIsPimsHospital) return 1;
    
    const aIsCategory = isCategoryBusRoute(a);
    const bIsCategory = isCategoryBusRoute(b);
    
    if (aIsCategory && !bIsCategory) return -1;
    if (!aIsCategory && bIsCategory) return 1;
    
    return 0;
  });
  
  return sortedRoutes.map(route => ({
    walkingSegment: {
      from: fromStop,
      to: walkDestination,
      distance: walkingTransfer.distance,
      time: walkingTransfer.time
    },
    busSegment: {
      route: route,
      from: walkDestination,
      to: destinationStop
    }
  }));
};

// IMPROVED: Find all possible connecting routes after walking between PIMS stops
export const findConnectingRoutesAfterWalking = (
  fromStop: string,
  toStop: string,
  availableRoutes: any[]
): any[] => {
  // Only consider PIMS transfers
  if (!isPimsStop(fromStop)) {
    return [];
  }
  
  // Determine the walk destination (the other PIMS stop)
  const walkDestination = getPimsWalkDestination(fromStop);
  
  if (!walkDestination) {
    return [];
  }
  
  const walkingTransfer = getWalkingTransfer(fromStop, walkDestination);
  
  if (!walkingTransfer.required) {
    return [];
  }
  
  console.log(`Looking for connecting routes from ${fromStop} via ${walkDestination} to ${toStop}`);
  
  // Get all routes that pass through the walk destination
  const routesThroughWalkDestination = getRoutesThroughStop(walkDestination, availableRoutes);
  
  console.log(`Found ${routesThroughWalkDestination.length} routes through ${walkDestination}`);
  
  // We'll collect all possible connections
  const possibleConnections: any[] = [];
  
  // For each route that passes through our walk destination,
  // find other routes that intersect with it at any point after walk destination
  routesThroughWalkDestination.forEach(route => {
    // Check all stops on this route after the walk destination
    const startIndex = route.stops.indexOf(walkDestination);
    
    if (startIndex === -1) return;
    
    // Check each subsequent stop for possible transfers to other routes
    for (let i = startIndex + 1; i < route.stops.length; i++) {
      const intersectionStop = route.stops[i];
      
      // If this stop is our final destination, we've found a direct route
      if (intersectionStop === toStop) {
        possibleConnections.push({
          walkingSegment: {
            from: fromStop,
            to: walkDestination,
            distance: walkingTransfer.distance,
            time: walkingTransfer.time
          },
          busSegment: {
            route: route,
            from: walkDestination,
            to: toStop
          }
        });
        continue;
      }
      
      // Find all routes that pass through this intersection stop
      const routesThroughIntersection = availableRoutes.filter(r => 
        r.stops.includes(intersectionStop) && r.stops.includes(toStop) && r.id !== route.id
      );
      
      // Check if any of these routes can take us to our destination
      routesThroughIntersection.forEach(secondRoute => {
        // Only consider if destination comes after intersection or if it's a category/PIMS bus
        const intersectionIndex = secondRoute.stops.indexOf(intersectionStop);
        const destIndex = secondRoute.stops.indexOf(toStop);
        
        const validOrder = intersectionIndex < destIndex;
        const isSpecialRoute = isCategoryBusRoute(secondRoute) || isPimsHospitalBus(secondRoute);
        
        if (validOrder || isSpecialRoute) {
          possibleConnections.push({
            walkingSegment: {
              from: fromStop,
              to: walkDestination,
              distance: walkingTransfer.distance,
              time: walkingTransfer.time
            },
            firstBusSegment: {
              route: route,
              from: walkDestination,
              to: intersectionStop
            },
            secondBusSegment: {
              route: secondRoute,
              from: intersectionStop,
              to: toStop
            }
          });
        }
      });
    }
  });
  
  console.log(`Found ${possibleConnections.length} possible connections`);
  
  // Sort: Prioritize direct connections first, then PIMS Hospital buses, then category routes
  return possibleConnections.sort((a, b) => {
    // Direct connections (just walk + one bus)
    const aIsDirect = !a.secondBusSegment;
    const bIsDirect = !b.secondBusSegment;
    
    if (aIsDirect && !bIsDirect) return -1;
    if (!aIsDirect && bIsDirect) return 1;
    
    // Check for PIMS Hospital buses
    const aHasPimsHospitalBus = aIsDirect 
      ? isPimsHospitalBus(a.busSegment.route) 
      : (isPimsHospitalBus(a.firstBusSegment.route) || isPimsHospitalBus(a.secondBusSegment.route));
      
    const bHasPimsHospitalBus = bIsDirect 
      ? isPimsHospitalBus(b.busSegment.route) 
      : (isPimsHospitalBus(b.firstBusSegment.route) || isPimsHospitalBus(b.secondBusSegment.route));
    
    if (aHasPimsHospitalBus && !bHasPimsHospitalBus) return -1;
    if (!aHasPimsHospitalBus && bHasPimsHospitalBus) return 1;
    
    // If both are direct or both are connections, prioritize category routes
    const aHasCategoryRoute = aIsDirect 
      ? isCategoryBusRoute(a.busSegment.route) 
      : (isCategoryBusRoute(a.firstBusSegment.route) || isCategoryBusRoute(a.secondBusSegment.route));
      
    const bHasCategoryRoute = bIsDirect 
      ? isCategoryBusRoute(b.busSegment.route) 
      : (isCategoryBusRoute(b.firstBusSegment.route) || isCategoryBusRoute(b.secondBusSegment.route));
    
    if (aHasCategoryRoute && !bHasCategoryRoute) return -1;
    if (!aHasCategoryRoute && bHasCategoryRoute) return 1;
    
    return 0;
  });
};

// Create a complete route result with walking segments
export const createRouteWithWalkingSegment = (
  fromStop: string,
  walkingTransfer: { required: boolean; distance: number; time: number },
  transferStop: string,
  busRoute: any,
  destinationStop: string
): any => {
  // Create route result with walking segment
  return {
    direct: false,
    routes: [
      {
        type: 'walk',
        busId: 'walking',
        busName: `Walk ${walkingTransfer.time} min`,
        from: fromStop,
        to: transferStop,
        stops: [fromStop, transferStop],
        distanceMeters: walkingTransfer.distance,
        walkingTime: walkingTransfer.time,
        color: '#3B82F6'
      },
      {
        busId: busRoute.id,
        busName: busRoute.name,
        from: transferStop,
        to: destinationStop,
        stops: busRoute.stops.slice(
          busRoute.stops.indexOf(transferStop),
          busRoute.stops.indexOf(destinationStop) + 1
        ),
        color: busRoute.color
      }
    ],
    walkSegments: 1,
    busSegments: 1,
    totalWalkingDistance: walkingTransfer.distance,
    totalWalkingTime: walkingTransfer.time
  };
};

// Main function to check for PIMS walking transfer routes
export const findPimsWalkingTransferRoutes = (
  fromStop: string,
  toStop: string,
  availableRoutes: any[]
): any[] => {
  const routes: any[] = [];
  
  // Only check for PIMS transfers
  if (!isPimsStop(fromStop)) {
    return routes;
  }
  
  console.log(`Checking PIMS walking transfer routes from ${fromStop} to ${toStop}`);
  
  // Get the walking destination (the other PIMS stop)
  const walkDestination = getPimsWalkDestination(fromStop);
  
  if (!walkDestination) {
    return routes;
  }
  
  const walkingTransfer = getWalkingTransfer(fromStop, walkDestination);
  
  if (!walkingTransfer.required) {
    return routes;
  }
  
  console.log(`Walking transfer available: ${walkingTransfer.time} min to ${walkDestination}`);
  
  // First try simple direct routes after walking
  const directRoutesAfterWalking = findRoutesAfterWalking(fromStop, toStop, availableRoutes);
  
  if (directRoutesAfterWalking && directRoutesAfterWalking.length > 0) {
    console.log(`Found ${directRoutesAfterWalking.length} direct routes after walking`);
    return directRoutesAfterWalking;
  }
  
  // If no direct routes found, try to find connecting routes
  const connectingRoutes = findConnectingRoutesAfterWalking(fromStop, toStop, availableRoutes);
  
  // Convert connecting routes to proper route objects
  connectingRoutes.forEach(connection => {
    if (!connection.secondBusSegment) {
      // This is a direct route (walk + one bus)
      routes.push({
        direct: false,
        routes: [
          {
            type: 'walk',
            busId: 'walking',
            busName: `Walk ${connection.walkingSegment.time} min`,
            from: connection.walkingSegment.from,
            to: connection.walkingSegment.to,
            stops: [connection.walkingSegment.from, connection.walkingSegment.to],
            distanceMeters: connection.walkingSegment.distance,
            walkingTime: connection.walkingSegment.time,
            color: '#3B82F6'
          },
          {
            busId: connection.busSegment.route.id,
            busName: connection.busSegment.route.name,
            from: connection.busSegment.from,
            to: connection.busSegment.to,
            stops: connection.busSegment.route.stops.slice(
              connection.busSegment.route.stops.indexOf(connection.busSegment.from),
              connection.busSegment.route.stops.indexOf(connection.busSegment.to) + 1
            ),
            color: connection.busSegment.route.color
          }
        ],
        walkSegments: 1,
        busSegments: 1,
        totalWalkingDistance: connection.walkingSegment.distance,
        totalWalkingTime: connection.walkingSegment.time
      });
    } else {
      // This is a connection route (walk + bus + bus)
      routes.push({
        direct: false,
        routes: [
          {
            type: 'walk',
            busId: 'walking',
            busName: `Walk ${connection.walkingSegment.time} min`,
            from: connection.walkingSegment.from,
            to: connection.walkingSegment.to,
            stops: [connection.walkingSegment.from, connection.walkingSegment.to],
            distanceMeters: connection.walkingSegment.distance,
            walkingTime: connection.walkingSegment.time,
            color: '#3B82F6'
          },
          {
            busId: connection.firstBusSegment.route.id,
            busName: connection.firstBusSegment.route.name,
            from: connection.firstBusSegment.from,
            to: connection.firstBusSegment.to,
            stops: connection.firstBusSegment.route.stops.slice(
              connection.firstBusSegment.route.stops.indexOf(connection.firstBusSegment.from),
              connection.firstBusSegment.route.stops.indexOf(connection.firstBusSegment.to) + 1
            ),
            color: connection.firstBusSegment.route.color
          },
          {
            busId: connection.secondBusSegment.route.id,
            busName: connection.secondBusSegment.route.name,
            from: connection.secondBusSegment.from,
            to: connection.secondBusSegment.to,
            stops: connection.secondBusSegment.route.stops.slice(
              connection.secondBusSegment.route.stops.indexOf(connection.secondBusSegment.from),
              connection.secondBusSegment.route.stops.indexOf(connection.secondBusSegment.to) + 1
            ),
            color: connection.secondBusSegment.route.color
          }
        ],
        walkSegments: 1,
        busSegments: 2,
        totalWalkingDistance: connection.walkingSegment.distance,
        totalWalkingTime: connection.walkingSegment.time
      });
    }
  });
  
  console.log(`Returning ${routes.length} PIMS walking transfer routes`);
  return routes;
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
    // If no direct routes, try to find connecting routes
    const connectingRoutes = findConnectingRoutesAfterWalking(fromStop, toStop, availableRoutes);
    
    if (connectingRoutes.length > 0) {
      // Extract just the route objects for simple suggestion display
      const routesForSuggestion = connectingRoutes.map(conn => {
        if (conn.secondBusSegment) {
          // For connections, suggest the first bus after walking
          return conn.firstBusSegment.route;
        } else {
          // For direct routes, suggest the bus
          return conn.busSegment.route;
        }
      });
      
      // Remove duplicates based on route ID
      const uniqueRoutes = Array.from(
        new Map(routesForSuggestion.map(route => [route.id, route])).values()
      );
      
      return {
        walkToHub: {
          hub: walkDestination,
          distanceMeters: walkingTransfer.distance,
          walkingTime: walkingTransfer.time
        },
        routes: uniqueRoutes
      };
    }
    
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
