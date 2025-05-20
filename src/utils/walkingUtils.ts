
// Walking transfer utility functions

// Map of nearby stops that require walking between them
export const nearbyTransfers = new Map<string, {to: string, distanceMeters: number}>([
  // PIMS connections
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
]);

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
