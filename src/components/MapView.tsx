
import React, { useEffect, useRef, useState } from 'react';
import { useBus, BusRoute } from '../context/BusContext';
import { toast } from 'sonner';
import { AlertCircle } from 'lucide-react';

// Google Maps will be loaded from CDN
declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

const MapView = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const { busRoutes } = useBus();
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  
  // Islamabad coordinates
  const center = { lat: 33.6844, lng: 73.0479 };
  
  // Function to initialize the map - will be called by the Google Maps callback
  window.initMap = () => {
    console.log('Google Maps callback fired');
    setIsScriptLoaded(true);
  };
  
  useEffect(() => {
    // Clean up function to remove any existing script and map instance
    const cleanup = () => {
      // Remove the script if it exists
      const scripts = document.querySelectorAll('script[src*="maps.googleapis.com"]');
      scripts.forEach(script => script.remove());
      
      // Reset map instance
      map.current = null;
    };
    
    // Load Google Maps API if not already loaded
    if (!window.google || !window.google.maps) {
      console.log('Loading Google Maps script...');
      cleanup();

      // Add script to document head instead of body for better compatibility
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyDFaXNvUSNlqQwTXP9GiWj7xqsQKYO5wCg&callback=initMap&v=weekly`;
      script.async = true;
      script.defer = true;
      
      script.onerror = () => {
        console.error('Failed to load Google Maps script');
        setMapError('Failed to load map library');
        toast.error('Could not load map library');
      };
      
      document.head.appendChild(script);
    } else {
      console.log('Google Maps already loaded');
      setIsScriptLoaded(true);
    }
    
    return cleanup;
  }, []);
  
  // Initialize map when script is loaded
  useEffect(() => {
    if (isScriptLoaded && mapContainer.current && !map.current) {
      try {
        console.log('Initializing Google Map...');
        // Create the map instance
        map.current = new window.google.maps.Map(mapContainer.current, {
          center,
          zoom: 11,
          mapTypeId: window.google.maps.MapTypeId.ROADMAP,
          mapTypeControl: true,
          streetViewControl: true,
          fullscreenControl: true,
        });
        
        // Set map as loaded
        setMapLoaded(true);
        setMapError(null);
        toast.success('Map loaded successfully!');
      } catch (error) {
        console.error('Error initializing map:', error);
        setMapError('Failed to initialize map');
        toast.error('Error initializing map');
      }
    }
  }, [isScriptLoaded]);
  
  // Add routes to map whenever busRoutes changes or map loads
  useEffect(() => {
    if (mapLoaded && busRoutes.length > 0 && map.current) {
      try {
        console.log('Adding routes to map...');
        addRoutesToMap();
      } catch (error) {
        console.error('Error adding routes to map:', error);
        setMapError('Failed to display routes on map');
        toast.error('Error displaying routes. Please try again.');
      }
    }
  }, [mapLoaded, busRoutes]);
  
  // Function to add routes to the map
  const addRoutesToMap = () => {
    if (!map.current || !mapLoaded || !window.google) return;
    
    // Clear existing markers
    if (map.current.markers) {
      map.current.markers.forEach((marker: any) => {
        marker.setMap(null);
      });
    }
    map.current.markers = [];
    
    // Clear existing polylines
    if (map.current.polylines) {
      map.current.polylines.forEach((line: any) => {
        line.setMap(null);
      });
    }
    map.current.polylines = [];
    
    // Create a central reference for bus stops to avoid duplicates
    const allStops = new Map();
    
    // Process each bus route
    busRoutes.forEach((route: BusRoute) => {
      if (!route.isActive) return;
      
      const lineColor = route.color || '#0ea5e9';
      const routeId = route.id;
      
      // Generate synthetic coordinates for stops since we don't have real GPS data
      const coordinates = generateSyntheticRoute(route.stops, center, routeId);
      
      // Create Google Maps LatLng objects
      const path = coordinates.map(coord => ({
        lat: coord[1],
        lng: coord[0]
      }));
      
      // Add the route polyline
      const polyline = new window.google.maps.Polyline({
        path: path,
        geodesic: true,
        strokeColor: lineColor,
        strokeOpacity: 0.8,
        strokeWeight: 4
      });
      
      polyline.setMap(map.current);
      
      // Store polyline for later cleanup
      if (!map.current.polylines) map.current.polylines = [];
      map.current.polylines.push(polyline);
      
      // Process stops
      route.stops.forEach((stop, index) => {
        // Use synthetic coordinates
        const coord = coordinates[index];
        
        // Store stops in our reference to avoid duplicates
        if (!allStops.has(stop)) {
          allStops.set(stop, {
            coord: { lat: coord[1], lng: coord[0] },
            routes: [{ id: route.id, name: route.name, color: lineColor }]
          });
        } else {
          // Add this route to the stop's routes if it's not already there
          const stopData = allStops.get(stop);
          if (!stopData.routes.some((r: any) => r.id === route.id)) {
            stopData.routes.push({ id: route.id, name: route.name, color: lineColor });
          }
        }
      });
    });
    
    // Now add all stops as markers
    allStops.forEach((data, stopName) => {
      const routesText = data.routes.map((r: any) => 
        `<span style="color:${r.color}">${r.name}</span>`
      ).join(', ');
      
      const infoWindow = new window.google.maps.InfoWindow({
        content: `<div><h3 style="font-weight:bold;margin-bottom:4px;">${stopName}</h3>
                 <p>Routes: ${routesText}</p></div>`
      });
      
      const marker = new window.google.maps.Marker({
        position: data.coord,
        map: map.current,
        title: stopName,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          fillColor: data.routes.length > 1 ? '#000000' : data.routes[0].color,
          fillOpacity: 0.8,
          strokeWeight: 1,
          strokeColor: '#ffffff',
          scale: 7
        }
      });
      
      marker.addListener('click', () => {
        infoWindow.open(map.current, marker);
      });
      
      // Store marker for later cleanup
      if (!map.current.markers) map.current.markers = [];
      map.current.markers.push(marker);
    });
  };
  
  // Function to generate synthetic coordinates for stops (same as before)
  const generateSyntheticRoute = (stops: string[], centerPoint: {lat: number, lng: number}, routeId: string) => {
    // Use a seeded random based on route ID for consistent generation
    const seedValue = routeId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Create a custom seeded random number generator
    const seededRandom = (seed: number) => {
      const x = Math.sin(seed) * 10000;
      return x - Math.floor(x);
    };

    // Generate a path with some randomness but overall logical progression
    const coordinates: number[][] = [];
    
    // Define route shape based on route type
    const isBRT = routeId.includes('LINE');
    const isAirport = routeId.includes('AIRPORT');
    
    // Different route patterns based on route type
    if (isBRT) {
      // BRT routes are more straight/direct
      const startAngle = seededRandom(seedValue) * Math.PI * 2;
      const length = 0.05 + seededRandom(seedValue + 1) * 0.05;
      
      stops.forEach((_, index) => {
        const progress = index / (stops.length - 1);
        const angle = startAngle + progress * Math.PI * (seededRandom(seedValue + index) > 0.5 ? 1 : -1);
        const distance = length * progress;
        
        const lng = centerPoint.lng + Math.cos(angle) * distance;
        const lat = centerPoint.lat + Math.sin(angle) * distance;
        
        coordinates.push([lng, lat]);
      });
    } else if (isAirport) {
      // Airport route goes from center to airport (northwest)
      const airportDirection = [73.0081, 33.6145]; // Approximate airport location
      
      stops.forEach((_, index) => {
        const progress = index / (stops.length - 1);
        const lng = centerPoint.lng + (airportDirection[0] - centerPoint.lng) * progress;
        const lat = centerPoint.lat + (airportDirection[1] - centerPoint.lat) * progress;
        
        // Add some small variation
        const jitter = 0.002 * (seededRandom(seedValue + index) - 0.5);
        coordinates.push([lng + jitter, lat + jitter]);
      });
    } else {
      // Regular routes have more variation and curves
      let currentLng = centerPoint.lng + (seededRandom(seedValue) - 0.5) * 0.05;
      let currentLat = centerPoint.lat + (seededRandom(seedValue + 1) - 0.5) * 0.05;
      
      stops.forEach((stop, index) => {
        // Add some randomness but keep within reasonable bounds
        const jitterLng = (seededRandom(seedValue + index * 2) - 0.5) * 0.01;
        const jitterLat = (seededRandom(seedValue + index * 3) - 0.5) * 0.01;
        
        // Use characters in stop name to influence direction slightly
        const nameInfluence = stop.length % 4 * 0.001; 
        
        currentLng += jitterLng + nameInfluence;
        currentLat += jitterLat + nameInfluence;
        
        // Keep within bounds of Islamabad/Rawalpindi area
        currentLng = Math.max(72.9, Math.min(73.2, currentLng));
        currentLat = Math.max(33.5, Math.min(33.8, currentLat));
        
        coordinates.push([currentLng, currentLat]);
      });
    }
    
    return coordinates;
  };
  
  return (
    <div className="w-full h-full relative">
      <div ref={mapContainer} className="w-full h-full rounded-lg" />
      
      {!isScriptLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 bg-opacity-70 dark:bg-opacity-70 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-bus-primary mx-auto"></div>
            <p className="mt-2 text-bus-primary font-medium">Loading map library...</p>
          </div>
        </div>
      )}
      
      {isScriptLoaded && !mapLoaded && !mapError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 bg-opacity-70 dark:bg-opacity-70 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-bus-primary mx-auto"></div>
            <p className="mt-2 text-bus-primary font-medium">Initializing map...</p>
          </div>
        </div>
      )}
      
      {mapError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 bg-opacity-70 dark:bg-opacity-70 rounded-lg">
          <div className="text-center max-w-md p-6 bg-white dark:bg-gray-700 rounded-lg shadow-lg">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-2">Map Error</h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4">{mapError}</p>
            <button 
              onClick={() => {
                setMapError(null);
                setMapLoaded(false);
                setIsScriptLoaded(false);
                // Reinitialize Google Maps with the updated API key
                const script = document.createElement('script');
                script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyDFaXNvUSNlqQwTXP9GiWj7xqsQKYO5wCg&callback=initMap&v=weekly`;
                script.async = true;
                script.defer = true;
                document.head.appendChild(script);
              }}
              className="px-4 py-2 bg-bus-primary text-white rounded-md hover:bg-bus-accent transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapView;
