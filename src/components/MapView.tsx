
import React, { useEffect, useRef, useState } from 'react';
import { useBus, BusRoute } from '../context/BusContext';
import { toast } from 'sonner';
import { AlertCircle } from 'lucide-react';

// MapboxGL will be loaded from CDN
declare global {
  interface Window {
    mapboxgl: any;
  }
}

const MapView = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const { busRoutes } = useBus();
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isMapboxLoaded, setIsMapboxLoaded] = useState(false);
  
  // Islamabad coordinates
  const center = [73.0479, 33.6844];
  
  useEffect(() => {
    // Load Mapbox GL JS from CDN
    if (window.mapboxgl) {
      // If already loaded, use it directly
      console.log('Mapbox already loaded in window object');
      setIsMapboxLoaded(true);
      initializeMap();
      return;
    }
    
    console.log('Loading Mapbox from CDN...');
    const script = document.createElement('script');
    script.src = 'https://api.mapbox.com/mapbox-gl-js/v2.14.1/mapbox-gl.js';
    script.async = true;
    
    script.onload = () => {
      console.log('Mapbox script loaded successfully');
      // Load CSS for Mapbox
      const link = document.createElement('link');
      link.href = 'https://api.mapbox.com/mapbox-gl-js/v2.14.1/mapbox-gl.css';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
      
      setIsMapboxLoaded(true);
      setTimeout(() => {
        initializeMap();
      }, 500); // Small delay to ensure library is fully initialized
    };
    
    script.onerror = () => {
      console.error('Failed to load Mapbox script');
      setMapError('Failed to load Mapbox library');
      toast.error('Could not load map library');
    };
    
    document.body.appendChild(script);
    
    return () => {
      // Clean up
      if (map.current) {
        map.current.remove();
      }
    };
  }, []);
  
  useEffect(() => {
    if (mapLoaded && busRoutes.length > 0) {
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
  
  const initializeMap = () => {
    if (!mapContainer.current || !window.mapboxgl) {
      console.error('Map container ref or mapboxgl not available');
      setMapError('Map initialization failed');
      return;
    }
    
    console.log('Initializing map...');
    const mapboxgl = window.mapboxgl;
    
    // Public token - using a well-known public demo token
    mapboxgl.accessToken = 'pk.eyJ1IjoiZXhhbXBsZXMiLCJhIjoiY2p0MG01MXRqMW45cjQzb2R6b2ptc3J4MSJ9.zA2W0IkI0c6KaAhJfk9bWg';
    
    try {
      // Remove existing map instance if it exists
      if (map.current) {
        console.log('Removing existing map instance');
        map.current.remove();
      }
      
      console.log('Creating new map instance');
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: center,
        zoom: 11,
        pitch: 30,
        attributionControl: true,
        preserveDrawingBuffer: true
      });
      
      // Add navigation controls
      map.current.addControl(
        new mapboxgl.NavigationControl(),
        'top-right'
      );
      
      map.current.once('load', () => {
        console.log('Map loaded event fired');
        setMapLoaded(true);
        setMapError(null);
        toast.success('Map loaded successfully!');
      });
      
      map.current.on('error', (err: any) => {
        console.error('Map error:', err);
        setMapError('Error loading map data');
        toast.error('Error loading map. Please try again later.');
      });
    } catch (error) {
      console.error('Failed to initialize map:', error);
      setMapError('Failed to initialize map');
      toast.error('Failed to load map. Please check your connection.');
    }
  };
  
  const addRoutesToMap = () => {
    if (!map.current || !mapLoaded) return;
    
    // Clear existing sources and layers first
    busRoutes.forEach((route: BusRoute) => {
      const routeId = route.id;
      if (map.current.getLayer(`route-${routeId}`)) {
        map.current.removeLayer(`route-${routeId}`);
      }
      if (map.current.getSource(`route-${routeId}`)) {
        map.current.removeSource(`route-${routeId}`);
      }
    });
    
    // Create a central reference for bus stops to avoid duplicates
    const allStops = new Map();
    
    // Process each bus route
    busRoutes.forEach((route: BusRoute) => {
      if (!route.isActive) return;
      
      const lineColor = route.color || '#0ea5e9';
      const routeId = route.id;
      
      // Generate synthetic coordinates for stops since we don't have real GPS data
      // This creates a visually appealing route path based on stop names
      const coordinates = generateSyntheticRoute(route.stops, center, routeId);
      
      // Check if the source already exists and remove it if it does
      if (map.current.getSource(`route-${routeId}`)) {
        map.current.removeLayer(`route-${routeId}`);
        map.current.removeSource(`route-${routeId}`);
      }
      
      // Add route line
      map.current.addSource(`route-${routeId}`, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {
            name: route.name,
            color: lineColor,
            type: route.type || 'FR'
          },
          geometry: {
            type: 'LineString',
            coordinates: coordinates
          }
        }
      });
      
      map.current.addLayer({
        id: `route-${routeId}`,
        type: 'line',
        source: `route-${routeId}`,
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': lineColor,
          'line-width': 4,
          'line-opacity': 0.8
        }
      });
      
      // Add stops as points on the map
      route.stops.forEach((stop, index) => {
        // Use synthetic coordinates
        const coord = coordinates[index];
        
        // Store stops in our reference to avoid duplicates
        if (!allStops.has(stop)) {
          allStops.set(stop, {
            coord,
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
      
      const popup = new window.mapboxgl.Popup({ offset: 25 }).setHTML(
        `<h3 class="font-bold">${stopName}</h3>
         <p>Routes: ${routesText}</p>`
      );
      
      new window.mapboxgl.Marker({
        color: data.routes.length > 1 ? '#000000' : data.routes[0].color
      })
        .setLngLat(data.coord)
        .setPopup(popup)
        .addTo(map.current);
    });
  };
  
  // Function to generate synthetic coordinates for stops
  // In a real application, you would use actual GPS coordinates from a database
  const generateSyntheticRoute = (stops: string[], centerPoint: number[], routeId: string) => {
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
        
        const lng = centerPoint[0] + Math.cos(angle) * distance;
        const lat = centerPoint[1] + Math.sin(angle) * distance;
        
        coordinates.push([lng, lat]);
      });
    } else if (isAirport) {
      // Airport route goes from center to airport (northwest)
      const airportDirection = [73.0081, 33.6145]; // Approximate airport location
      
      stops.forEach((_, index) => {
        const progress = index / (stops.length - 1);
        const lng = centerPoint[0] + (airportDirection[0] - centerPoint[0]) * progress;
        const lat = centerPoint[1] + (airportDirection[1] - centerPoint[1]) * progress;
        
        // Add some small variation
        const jitter = 0.002 * (seededRandom(seedValue + index) - 0.5);
        coordinates.push([lng + jitter, lat + jitter]);
      });
    } else {
      // Regular routes have more variation and curves
      let currentLng = centerPoint[0] + (seededRandom(seedValue) - 0.5) * 0.05;
      let currentLat = centerPoint[1] + (seededRandom(seedValue + 1) - 0.5) * 0.05;
      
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
      
      {!isMapboxLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 bg-opacity-70 dark:bg-opacity-70 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-bus-primary mx-auto"></div>
            <p className="mt-2 text-bus-primary font-medium">Loading map library...</p>
          </div>
        </div>
      )}
      
      {isMapboxLoaded && !mapLoaded && !mapError && (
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
                setTimeout(() => initializeMap(), 1000);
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
