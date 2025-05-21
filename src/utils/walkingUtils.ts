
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

// Find basic routes after walking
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
  const routesFromTransferStop = availableRoutes.filter(route => 
    route.stops.includes(walkDestination) && 
    route.stops.includes(destinationStop) &&
    route.stops.indexOf(destinationStop) > route.stops.indexOf(walkDestination)
  );
  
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
    
    const transferStopIndex = route.stops.indexOf(walkDestination);
    const destStopIndex = route.stops.indexOf(toStop);
    
    // Only consider routes where destination comes after transfer stop
    if (transferStopIndex < destStopIndex) {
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

// These are the missing functions that need to be implemented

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
  const routesFromTransferStop = availableRoutes.filter(route => 
    route.stops.includes(walkDestination) && 
    route.stops.includes(toStop) &&
    route.stops.indexOf(toStop) > route.stops.indexOf(walkDestination)
  );
  
  if (routesFromTransferStop.length === 0) {
    return null;
  }
  
  return {
    walkToHub: {
      hub: walkDestination,
      distanceMeters: walkingTransfer.distance,
      walkingTime: walkingTransfer.time
    },
    routes: routesFromTransferStop
  };
};

// Define a type for a leg in a journey
interface JourneyLeg {
  type: 'bus' | 'walk';
  from: string;
  to: string;
  route?: any;
  distance?: number;
  time?: number;
}

// Define a type for a complete journey
interface ComplexJourney {
  legs: JourneyLeg[];
  totalDistance: number;
  totalWalkingDistance: number;
  totalWalkingTime: number;
  totalTransfers: number;
}

// Function to find multi-leg journeys using walking transfers
export const findMultiLegJourney = (
  fromStop: string,
  toStop: string,
  availableRoutes: any[]
): ComplexJourney | null => {
  // For now, focus only on PIMS transfers as requested
  if (fromStop !== 'PIMS Hospital' && fromStop !== 'PIMS Metro Station') {
    // Check if we can take a bus to PIMS station/hospital first
    const routesToPims = availableRoutes.filter(route => 
      route.stops.includes(fromStop) && 
      (route.stops.includes('PIMS Hospital') || route.stops.includes('PIMS Metro Station'))
    );
    
    if (routesToPims.length === 0) {
      return null;
    }
    
    // We can only handle simple cases for now - direct to PIMS then walking transfer
    for (const route of routesToPims) {
      const pimsStopIndex = route.stops.indexOf('PIMS Hospital');
      const pimsMetroIndex = route.stops.indexOf('PIMS Metro Station');
      
      let intermediateStop = '';
      if (pimsStopIndex !== -1) intermediateStop = 'PIMS Hospital';
      else if (pimsMetroIndex !== -1) intermediateStop = 'PIMS Metro Station';
      else continue;
      
      const fromStopIndex = route.stops.indexOf(fromStop);
      const intermediateStopIndex = route.stops.indexOf(intermediateStop);
      
      // Make sure the PIMS stop comes after the from stop
      if (fromStopIndex < intermediateStopIndex) {
        const walkDestination = intermediateStop === 'PIMS Hospital' ? 'PIMS Metro Station' : 'PIMS Hospital';
        const walkingTransfer = getWalkingTransfer(intermediateStop, walkDestination);
        
        // Find routes from the walk destination to the final destination
        const routesAfterWalk = availableRoutes.filter(r => 
          r.stops.includes(walkDestination) && 
          r.stops.includes(toStop) &&
          r.stops.indexOf(toStop) > r.stops.indexOf(walkDestination)
        );
        
        if (routesAfterWalk.length > 0) {
          // Create a multi-leg journey
          const finalRoute = routesAfterWalk[0]; // Take the first available route
          
          return {
            legs: [
              {
                type: 'bus',
                from: fromStop,
                to: intermediateStop,
                route: route
              },
              {
                type: 'walk',
                from: intermediateStop,
                to: walkDestination,
                distance: walkingTransfer.distance,
                time: walkingTransfer.time
              },
              {
                type: 'bus',
                from: walkDestination,
                to: toStop,
                route: finalRoute
              }
            ],
            totalDistance: 0, // We don't have total distance for bus routes
            totalWalkingDistance: walkingTransfer.distance,
            totalWalkingTime: walkingTransfer.time,
            totalTransfers: 2 // 1 bus-to-walk + 1 walk-to-bus
          };
        }
      }
    }
  }
  
  // Direct walking transfer case - from PIMS Hospital to PIMS Metro Station or vice versa
  const directWalkingTransfer = getWalkingTransfer(fromStop, fromStop === 'PIMS Hospital' ? 'PIMS Metro Station' : 'PIMS Hospital');
  
  if (directWalkingTransfer.required) {
    const walkDestination = fromStop === 'PIMS Hospital' ? 'PIMS Metro Station' : 'PIMS Hospital';
    
    // Find routes from the walk destination to the final destination
    const routesAfterDirectWalk = availableRoutes.filter(route => 
      route.stops.includes(walkDestination) && 
      route.stops.includes(toStop) &&
      route.stops.indexOf(toStop) > route.stops.indexOf(walkDestination)
    );
    
    if (routesAfterDirectWalk.length > 0) {
      // Create a journey with walking + bus
      const finalRoute = routesAfterDirectWalk[0];
      
      return {
        legs: [
          {
            type: 'walk',
            from: fromStop,
            to: walkDestination,
            distance: directWalkingTransfer.distance,
            time: directWalkingTransfer.time
          },
          {
            type: 'bus',
            from: walkDestination,
            to: toStop,
            route: finalRoute
          }
        ],
        totalDistance: 0,
        totalWalkingDistance: directWalkingTransfer.distance,
        totalWalkingTime: directWalkingTransfer.time,
        totalTransfers: 1
      };
    }
  }
  
  return null;
};

// Calculate journey details
export const calculateJourneyDetails = (journey: ComplexJourney): { 
  totalDistance: number;
  totalStops: number;
  totalWalkingDistance: number;
  totalWalkingTime: number;
  totalTransfers: number;
} => {
  let totalStops = 0;
  
  // Count stops in each bus leg
  journey.legs.forEach(leg => {
    if (leg.type === 'bus' && leg.route) {
      const fromIndex = leg.route.stops.indexOf(leg.from);
      const toIndex = leg.route.stops.indexOf(leg.to);
      
      if (fromIndex !== -1 && toIndex !== -1) {
        // Add number of stops in this leg (excluding the starting stop)
        totalStops += Math.abs(toIndex - fromIndex);
      }
    }
  });
  
  return {
    totalDistance: journey.totalDistance,
    totalStops,
    totalWalkingDistance: journey.totalWalkingDistance,
    totalWalkingTime: journey.totalWalkingTime,
    totalTransfers: journey.totalTransfers
  };
};

// Format complex journey into a route result for display
export const formatComplexJourney = (journey: ComplexJourney): any => {
  if (!journey || !journey.legs || journey.legs.length === 0) {
    return null;
  }
  
  // Convert journey legs to route segments
  const routes = journey.legs.map(leg => {
    if (leg.type === 'walk') {
      return {
        type: 'walk',
        busId: 'walking',
        busName: `Walk ${leg.time} min`,
        from: leg.from,
        to: leg.to,
        stops: [leg.from, leg.to],
        distanceMeters: leg.distance,
        walkingTime: leg.time,
        color: '#3B82F6'
      };
    } else {
      // Bus leg
      const route = leg.route;
      const fromIndex = route.stops.indexOf(leg.from);
      const toIndex = route.stops.indexOf(leg.to);
      
      return {
        busId: route.id,
        busName: route.name,
        from: leg.from,
        to: leg.to,
        stops: route.stops.slice(
          Math.min(fromIndex, toIndex),
          Math.max(fromIndex, toIndex) + 1
        ),
        color: route.color
      };
    }
  });
  
  // Calculate walking segments
  const walkSegments = journey.legs.filter(leg => leg.type === 'walk').length;
  const busSegments = journey.legs.filter(leg => leg.type === 'bus').length;
  
  // Create the complete route result
  return {
    direct: false,
    routes: routes,
    walkSegments,
    busSegments,
    totalWalkingDistance: journey.totalWalkingDistance,
    totalWalkingTime: journey.totalWalkingTime,
    totalTransfers: journey.totalTransfers
  };
};
