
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

// Is bus route from specific category (FR, BRT, Shuttle) OR PIMS Hospital buses
export const isCategoryBusRoute = (busRoute: any): boolean => {
  if (!busRoute || !busRoute.name) return false;
  
  const routeName = busRoute.name.toUpperCase();
  return routeName.includes('FR') || // Feeder Routes
         routeName.includes('BRT') || // BRT Routes
         routeName.includes('SHUTTLE') || // Shuttle Services
         isPimsHospitalBus(busRoute); // PIMS Hospital specific buses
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
  
  // Only check for PIMS transfers
  if (!isPimsStop(fromStop)) {
    return routes;
  }
  
  console.log(`Checking PIMS walking transfer routes from ${fromStop} to ${toStop}`);
  
  // First, check if user just wants to walk between PIMS stops
  if (isPimsStop(toStop)) {
    const walkingRoute = createPimsWalkingRoute(fromStop, toStop);
    if (walkingRoute) {
      routes.push(walkingRoute);
      return routes;
    }
  }
  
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
  
  // Find buses from the walk destination to the final destination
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
  
  // Sort: prioritize PIMS Hospital buses, then category routes
  return routes.sort((a, b) => {
    // If it's just walking, prioritize it
    if (a.busSegments === 0 && b.busSegments > 0) return -1;
    if (a.busSegments > 0 && b.busSegments === 0) return 1;
    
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
