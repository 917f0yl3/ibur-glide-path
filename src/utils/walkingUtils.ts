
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
  
  // Airport connections
  ['Faiz Ahmad Faiz Metro Station', {to: 'Faiz Ahmad Faiz Bus Terminal', distanceMeters: 200}],
  ['Faiz Ahmad Faiz Bus Terminal', {to: 'Faiz Ahmad Faiz Metro Station', distanceMeters: 200}],
  
  ['N-5 Metro Station', {to: 'Airport Shuttle Stop', distanceMeters: 350}],
  ['Airport Shuttle Stop', {to: 'N-5 Metro Station', distanceMeters: 350}],
]);

// Define major transfer hubs - stops with many route intersections
export const majorTransferHubs = [
  'PIMS Metro Station', 
  'PIMS Hospital', 
  'Faizabad Interchange',
  'Golra Morh Metro Station',
  'Saddar Metro Station',
  'Kashmir Highway Metro Station',
  'Faiz Ahmad Faiz Metro Station',
  'N-5 Metro Station'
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
  
  // NEW: Implement advanced multi-leg journey planning with multiple transfers
  return findMultiLegJourney(fromStop, toStop, availableRoutes);
};

// Define the type for a route segment
interface RouteSegment {
  type: 'bus' | 'walk';
  from: string;
  to: string;
  route?: any;
  distanceMeters?: number;
  walkingTime?: number;
}

// Define the type for a complete journey
interface CompleteJourney {
  segments: RouteSegment[];
  totalSegments: number;
  totalWalkingDistance: number;
  totalWalkingTime: number;
}

// New function to find multi-leg journeys with multiple transfers
export const findMultiLegJourney = (
  fromStop: string,
  toStop: string,
  availableRoutes: any[],
  maxTransfers: number = 3, // Maximum number of allowed transfers
  maxWalkingDistance: number = 800, // Maximum walking distance per segment
  visitedStops: Set<string> = new Set(),
  currentPath: RouteSegment[] = []
): {
  segments: RouteSegment[];
  totalSegments: number;
  totalWalkingDistance: number;
  totalWalkingTime: number;
} | null => {
  // Prevent infinite recursion by tracking visited stops
  if (visitedStops.has(fromStop) || currentPath.length > maxTransfers * 2) {
    return null;
  }
  
  // Mark current stop as visited
  visitedStops.add(fromStop);
  
  // 1. Check if we can reach the destination directly from here
  const directRoutes = availableRoutes.filter(route => 
    route.stops.includes(fromStop) && 
    route.stops.includes(toStop) &&
    route.stops.indexOf(toStop) > route.stops.indexOf(fromStop)
  );
  
  if (directRoutes.length > 0) {
    // We found a direct route to the destination from this stop
    const newSegment: RouteSegment = {
      type: 'bus',
      from: fromStop,
      to: toStop,
      route: directRoutes[0]
    };
    
    const finalPath = [...currentPath, newSegment];
    
    // Calculate total walking statistics
    const walkSegments = finalPath.filter(segment => segment.type === 'walk');
    const totalWalkingDistance = walkSegments.reduce((sum, segment) => sum + (segment.distanceMeters || 0), 0);
    const totalWalkingTime = walkSegments.reduce((sum, segment) => sum + (segment.walkingTime || 0), 0);
    
    return {
      segments: finalPath,
      totalSegments: finalPath.length,
      totalWalkingDistance,
      totalWalkingTime
    };
  }
  
  // 2. Try all possible walkable transfers from this stop
  const walkableTransfers = findAllNearbyTransfers(fromStop).filter(
    transfer => transfer.distanceMeters <= maxWalkingDistance && !visitedStops.has(transfer.to)
  );
  
  for (const transfer of walkableTransfers) {
    const walkSegment: RouteSegment = {
      type: 'walk',
      from: fromStop,
      to: transfer.to,
      distanceMeters: transfer.distanceMeters,
      walkingTime: transfer.walkingTime
    };
    
    // Recursively try to find a route from the transfer destination
    const subPath = findMultiLegJourney(
      transfer.to,
      toStop,
      availableRoutes,
      maxTransfers,
      maxWalkingDistance,
      new Set(visitedStops),
      [...currentPath, walkSegment]
    );
    
    if (subPath) {
      return subPath;
    }
  }
  
  // 3. Try all bus routes departing from this stop to find potential transfer points
  for (const route of availableRoutes) {
    const stopIndex = route.stops.indexOf(fromStop);
    
    if (stopIndex >= 0 && stopIndex < route.stops.length - 1) {
      // This bus route stops at the current location
      
      // Check all subsequent stops on this route as potential transfer points
      for (let i = stopIndex + 1; i < route.stops.length; i++) {
        const nextStop = route.stops[i];
        
        // Skip already visited stops
        if (visitedStops.has(nextStop)) continue;
        
        // Create a bus segment to this transfer point
        const busSegment: RouteSegment = {
          type: 'bus',
          from: fromStop,
          to: nextStop,
          route: route
        };
        
        // Recursively find a path from this transfer point
        const subPath = findMultiLegJourney(
          nextStop,
          toStop,
          availableRoutes,
          maxTransfers,
          maxWalkingDistance,
          new Set(visitedStops),
          [...currentPath, busSegment]
        );
        
        if (subPath) {
          return subPath;
        }
      }
    }
  }
  
  // No route found
  return null;
};

// Calculate total segments and transfers for a journey
export const calculateJourneyDetails = (journey: CompleteJourney | null): {
  totalSegments: number;
  busSegments: number;
  walkingSegments: number;
  totalTransfers: number;
  totalWalkingDistance: number;
  totalWalkingTime: number;
} => {
  if (!journey) {
    return {
      totalSegments: 0,
      busSegments: 0,
      walkingSegments: 0,
      totalTransfers: 0,
      totalWalkingDistance: 0,
      totalWalkingTime: 0
    };
  }
  
  const busSegments = journey.segments.filter(segment => segment.type === 'bus').length;
  const walkingSegments = journey.segments.filter(segment => segment.type === 'walk').length;
  
  // Calculate transfers (each change between bus segments counts as one transfer)
  let totalTransfers = 0;
  
  for (let i = 0; i < journey.segments.length - 1; i++) {
    // If we have bus followed by bus, it's a transfer
    // If we have bus → walk → bus, it's still just one transfer from the user perspective
    if (journey.segments[i].type === 'bus' && 
        (journey.segments[i + 1].type === 'bus' || 
         (i + 2 < journey.segments.length && journey.segments[i + 1].type === 'walk' && journey.segments[i + 2].type === 'bus'))) {
      totalTransfers++;
    }
  }
  
  return {
    totalSegments: journey.segments.length,
    busSegments,
    walkingSegments,
    totalTransfers,
    totalWalkingDistance: journey.totalWalkingDistance,
    totalWalkingTime: journey.totalWalkingTime
  };
};

// Format a complex journey into a user-friendly route result
export const formatComplexJourney = (journey: CompleteJourney): any => {
  if (!journey || journey.segments.length === 0) return null;
  
  // Organize the journey into a RouteResult format
  return {
    direct: journey.segments.length === 1,
    routes: journey.segments.map(segment => {
      if (segment.type === 'bus') {
        return {
          ...segment.route,
          from: segment.from,
          to: segment.to,
        };
      } else {
        // Walking segments will be handled specially in RouteDisplay
        return {
          type: 'walk',
          from: segment.from,
          to: segment.to,
          distanceMeters: segment.distanceMeters,
          walkingTime: segment.walkingTime,
          // Add empty properties to match the bus route structure
          stops: [segment.from, segment.to],
          color: '#3B82F6', // Blue color for walking
          busName: `Walk (${segment.walkingTime} min)`
        };
      }
    }),
    walkSegments: journey.segments.filter(segment => segment.type === 'walk').length,
    busSegments: journey.segments.filter(segment => segment.type === 'bus').length,
    totalWalkingDistance: journey.totalWalkingDistance,
    totalWalkingTime: journey.totalWalkingTime,
    complexJourney: true
  };
};

