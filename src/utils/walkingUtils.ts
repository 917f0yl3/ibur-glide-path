
// Walking transfer utility functions

// Map of nearby stops that require walking between them
export const nearbyTransfers = new Map<string, {to: string, distanceMeters: number}>([
  // PIMS connections - Bidirectional walking transfers
  ['PIMS Hospital', {to: 'PIMS Metro Station', distanceMeters: 650}],
  ['PIMS Gate', {to: 'PIMS Metro Station', distanceMeters: 500}],
  ['PIMS Metro Station', {to: 'PIMS Hospital', distanceMeters: 650}],
  ['PIMS Metro Station', {to: 'PIMS Gate', distanceMeters: 500}],
  
  // Common transfer points
  ['Faizabad Metro Station', {to: 'Faizabad Interchange', distanceMeters: 300}],
  ['Faizabad Interchange', {to: 'Faizabad Metro Station', distanceMeters: 300}],
  
  ['Golra Morh Metro Station', {to: 'Golra Morh Chowk', distanceMeters: 250}],
  ['Golra Morh Chowk', {to: 'Golra Morh Metro Station', distanceMeters: 250}],
  
  ['Chaman Metro Station', {to: 'G-9/4 Park', distanceMeters: 200}],
  ['G-9/4 Park', {to: 'Chaman Metro Station', distanceMeters: 200}],
  
  ['Kashmir Chowk', {to: 'Kashmir Highway Metro Station', distanceMeters: 350}],
  ['Kashmir Highway Metro Station', {to: 'Kashmir Chowk', distanceMeters: 350}],
  
  // Major hubs for walking transfers (PIMS area specifics)
  ['Saddar Metro Station', {to: 'PIMS Metro Station', distanceMeters: 750}],
  ['PIMS Metro Station', {to: 'Saddar Metro Station', distanceMeters: 750}],
]);

// Define major transfer hubs - stops with many route intersections
export const majorTransferHubs = [
  'PIMS Metro Station', 
  'PIMS Hospital', 
  'Faizabad Interchange',
  'Golra Morh Metro Station',
  'Saddar Metro Station',
  'Kashmir Highway Metro Station'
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
  
  // Check all entries in nearbyTransfers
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

// Find nearest major hub within walkable distance
export const findNearestMajorHub = (fromStop: string, maxWalkingDistance: number = 800): {
  hub: string;
  distanceMeters: number;
  walkingTime: number;
} | null => {
  const nearbyOptions = findAllNearbyTransfers(fromStop);
  
  // Filter for major hubs within max walking distance
  const nearbyHubs = nearbyOptions.filter(option => 
    isMajorTransferHub(option.to) && 
    option.distanceMeters <= maxWalkingDistance
  );
  
  // Sort by distance (closest first)
  nearbyHubs.sort((a, b) => a.distanceMeters - b.distanceMeters);
  
  // Return the closest hub or null if none found
  if (nearbyHubs.length > 0) {
    return {
      hub: nearbyHubs[0].to,
      distanceMeters: nearbyHubs[0].distanceMeters,
      walkingTime: nearbyHubs[0].walkingTime
    };
  }
  
  return null;
};

// Enhanced suggestion function that checks for walkable major hubs and incorporates them into routes
export const suggestWalkableRouteOption = (
  fromStop: string, 
  toStop: string,
  availableRoutes: any[],
  maxWalkingDistance: number = 800
): { 
  walkToHub: { hub: string; distanceMeters: number; walkingTime: number; };
  routes: any[];
} | null => {
  // Find nearest major hub
  const nearestHub = findNearestMajorHub(fromStop, maxWalkingDistance);
  
  if (!nearestHub) return null;
  
  // Check if routes exist from the hub to destination
  const hubRoutes = availableRoutes.filter(route => 
    route.stops && 
    route.stops.includes(nearestHub.hub) && 
    route.stops.includes(toStop) &&
    // Ensure the destination comes after the hub in the route's stops
    route.stops.indexOf(toStop) > route.stops.indexOf(nearestHub.hub)
  );
  
  if (hubRoutes.length === 0) return null;
  
  return {
    walkToHub: nearestHub,
    routes: hubRoutes
  };
};

// New function: Get integrated route combining walking transfer with bus routes
// This is a key enhancement to treat walking transfers as official parts of routes
export const getIntegratedWalkingRoute = (
  fromStop: string,
  toStop: string,
  availableRoutes: any[]
): {
  segments: Array<{
    type: 'bus' | 'walk';
    from: string;
    to: string;
    route?: any;
    distanceMeters?: number;
    walkingTime?: number;
  }>;
  totalSegments: number;
} | null => {
  // Check direct routes first
  const directRoutes = availableRoutes.filter(route => 
    route.stops.includes(fromStop) && 
    route.stops.includes(toStop) &&
    route.stops.indexOf(toStop) > route.stops.indexOf(fromStop)
  );
  
  if (directRoutes.length > 0) {
    return {
      segments: [{
        type: 'bus',
        from: fromStop,
        to: toStop,
        route: directRoutes[0]
      }],
      totalSegments: 1
    };
  }
  
  // Try walking transfers for major hubs like PIMS
  const walkableTransfers = findAllNearbyTransfers(fromStop);
  
  // For each possible walking transfer, check if there are routes from there to destination
  for (const transfer of walkableTransfers) {
    const routesAfterWalking = availableRoutes.filter(route => 
      route.stops.includes(transfer.to) && 
      route.stops.includes(toStop) &&
      route.stops.indexOf(toStop) > route.stops.indexOf(transfer.to)
    );
    
    if (routesAfterWalking.length > 0) {
      // We found a valid walk + bus route
      return {
        segments: [
          {
            type: 'walk',
            from: fromStop,
            to: transfer.to,
            distanceMeters: transfer.distanceMeters,
            walkingTime: transfer.walkingTime
          },
          {
            type: 'bus',
            from: transfer.to,
            to: toStop,
            route: routesAfterWalking[0]
          }
        ],
        totalSegments: 2
      };
    }
  }
  
  // Special focus on PIMS Metro ↔ PIMS Hospital bidirectional transfer
  if (fromStop === 'PIMS Metro Station' || fromStop === 'PIMS Hospital') {
    const alternateStop = fromStop === 'PIMS Metro Station' ? 'PIMS Hospital' : 'PIMS Metro Station';
    const walkingTransfer = getWalkingTransfer(fromStop, alternateStop);
    
    if (walkingTransfer.required) {
      // Now check for routes from this alternate stop
      const routesFromAlternate = availableRoutes.filter(route => 
        route.stops.includes(alternateStop) && 
        route.stops.includes(toStop) &&
        route.stops.indexOf(toStop) > route.stops.indexOf(alternateStop)
      );
      
      if (routesFromAlternate.length > 0) {
        // We found a valid route via the PIMS walking transfer
        return {
          segments: [
            {
              type: 'walk',
              from: fromStop,
              to: alternateStop,
              distanceMeters: walkingTransfer.distance,
              walkingTime: walkingTransfer.time
            },
            {
              type: 'bus',
              from: alternateStop,
              to: toStop,
              route: routesFromAlternate[0]
            }
          ],
          totalSegments: 2
        };
      }
    }
  }
  
  // If no integrated route found
  return null;
};
