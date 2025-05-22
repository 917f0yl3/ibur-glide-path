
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

// Is bus route from specific category (FR, BRT, Shuttle)
const isCategoryBusRoute = (busRoute: any): boolean => {
  if (!busRoute || !busRoute.name) return false;
  
  const routeName = busRoute.name.toUpperCase();
  return routeName.includes('FR') || // Feeder Routes
         routeName.includes('BRT') || // BRT Routes
         routeName.includes('SHUTTLE'); // Shuttle Services
};

// Find routes after walking between PIMS Hospital and PIMS Metro Station
export const findRoutesAfterWalking = (
  fromStop: string, 
  destinationStop: string,
  availableRoutes: any[]
): any[] | null => {
  // Only consider PIMS walking transfers
  if (fromStop !== 'PIMS Hospital' && fromStop !== 'PIMS Metro Station') {
    return null;
  }
  
  // Get the walking transfer destination
  const walkDestination = fromStop === 'PIMS Hospital' ? 'PIMS Metro Station' : 'PIMS Hospital';
  const walkingTransfer = getWalkingTransfer(fromStop, walkDestination);
  
  if (!walkingTransfer.required) {
    return null;
  }
  
  // Find buses from the walk destination to the final destination
  // Specifically look for FR Buses, BRT Routes, and Shuttle Services
  const routesFromTransferStop = availableRoutes.filter(route => {
    // Check if route passes through the walk destination
    if (!route.stops.includes(walkDestination)) return false;
    
    // Check if route passes through the final destination
    if (!route.stops.includes(destinationStop)) return false;
    
    // Special handling for checking category routes (FR, BRT, Shuttle)
    const isCategoryRoute = isCategoryBusRoute(route);
    
    // Either must be a category route OR must reach destination after transfer stop
    const validRouteOrder = route.stops.indexOf(destinationStop) > route.stops.indexOf(walkDestination);
    
    return isCategoryRoute || validRouteOrder;
  });
  
  if (routesFromTransferStop.length === 0) {
    return null;
  }
  
  return routesFromTransferStop.map(route => ({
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
  if (fromStop !== 'PIMS Hospital' && fromStop !== 'PIMS Metro Station') {
    return routes;
  }
  
  // Get the walking destination (the other PIMS stop)
  const walkDestination = fromStop === 'PIMS Hospital' ? 'PIMS Metro Station' : 'PIMS Hospital';
  const walkingTransfer = getWalkingTransfer(fromStop, walkDestination);
  
  if (!walkingTransfer.required) {
    return routes;
  }
  
  // Find routes from the transfer stop to the destination
  for (const route of availableRoutes) {
    if (!route.stops.includes(walkDestination) || !route.stops.includes(toStop)) {
      continue;
    }
    
    // Check if this is a FR, BRT or Shuttle route
    const isCategoryRoute = isCategoryBusRoute(route);
    
    const transferStopIndex = route.stops.indexOf(walkDestination);
    const destStopIndex = route.stops.indexOf(toStop);
    
    // For category routes (FR, BRT, Shuttle), consider routes in both directions
    // For regular routes, only consider routes where destination comes after transfer stop
    if (isCategoryRoute || transferStopIndex < destStopIndex) {
      routes.push(
        createRouteWithWalkingSegment(
          fromStop,
          walkingTransfer,
          walkDestination,
          route,
          toStop
        )
      );
    }
  }
  
  return routes;
};

// Suggest walkable route option function for RouteDisplay.tsx
export const suggestWalkableRouteOption = (
  fromStop: string,
  toStop: string,
  availableRoutes: any[]
): { walkToHub: { hub: string; distanceMeters: number; walkingTime: number }; routes: any[] } | null => {
  // Only consider PIMS transfers
  if (fromStop !== 'PIMS Hospital' && fromStop !== 'PIMS Metro Station') {
    return null;
  }
  
  // Get the walking transfer destination
  const walkDestination = fromStop === 'PIMS Hospital' ? 'PIMS Metro Station' : 'PIMS Hospital';
  const walkingTransfer = getWalkingTransfer(fromStop, walkDestination);
  
  if (!walkingTransfer.required) {
    return null;
  }
  
  // Find buses from the walk destination to the final destination
  // Specifically prioritize FR Buses, BRT Routes, and Shuttle Services
  const routesFromTransferStop = availableRoutes.filter(route => {
    // Must include both transfer point and destination
    if (!route.stops.includes(walkDestination) || !route.stops.includes(toStop)) {
      return false;
    }
    
    // Special handling for FR, BRT, or Shuttle routes (prioritize these)
    const isCategoryRoute = isCategoryBusRoute(route);
    
    // For regular routes, destination should be after transfer point
    const validRouteOrder = route.stops.indexOf(toStop) > route.stops.indexOf(walkDestination);
    
    // Either must be a category route OR must have valid route order
    return isCategoryRoute || validRouteOrder;
  });
  
  if (routesFromTransferStop.length === 0) {
    return null;
  }
  
  // Prioritize category routes (FR, BRT, Shuttle) in the returned list
  const sortedRoutes = [...routesFromTransferStop].sort((a, b) => {
    const aIsCategoryRoute = isCategoryBusRoute(a) ? 1 : 0;
    const bIsCategoryRoute = isCategoryBusRoute(b) ? 1 : 0;
    return bIsCategoryRoute - aIsCategoryRoute; // Sort category routes first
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
