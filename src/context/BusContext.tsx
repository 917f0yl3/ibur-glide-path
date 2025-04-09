import React, { createContext, useContext, useState, useEffect } from 'react';

// Define types for our data
export type BusStop = string;

export type BusRoute = {
  id: string;
  name: string;
  stops: BusStop[];
  isActive?: boolean;
  status?: 'active' | 'trial' | 'unavailable' | 'suspended';
};

export type RouteResult = {
  direct: boolean;
  routes: {
    busId: string;
    busName: string;
    from: BusStop;
    to: BusStop;
    stops: BusStop[];
  }[];
};

export type NewsUpdate = {
  id: string;
  message: string;
  timestamp: Date;
  isUrgent?: boolean;
};

export type FavoriteRoute = {
  id: string;
  from: string;
  to: string;
  timestamp: Date;
};

type BusContextType = {
  busRoutes: BusRoute[];
  setBusRoutes: (routes: BusRoute[]) => void;
  newsUpdates: NewsUpdate[];
  setNewsUpdates: (updates: NewsUpdate[]) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  findDirectRoute: (from: string, to: string) => RouteResult | null;
  findConnectingRoutes: (from: string, to: string) => RouteResult[];
  addBusRoute: (route: Omit<BusRoute, 'id'>) => void;
  updateBusRoute: (id: string, route: Partial<BusRoute>) => void;
  deleteBusRoute: (id: string) => void;
  addNewsUpdate: (update: Omit<NewsUpdate, 'id' | 'timestamp'>) => void;
  deleteNewsUpdate: (id: string) => void;
  favoriteRoutes: FavoriteRoute[];
  addFavoriteRoute: (from: string, to: string) => void;
  removeFavoriteRoute: (id: string) => void;
  recentSearches: {from: string, to: string}[];
  addRecentSearch: (from: string, to: string) => void;
  findAllRoutes: (from: string, to: string) => RouteResult[];
};

const BusContext = createContext<BusContextType | undefined>(undefined);

// Initial bus route data from your requirements
const initialBusRoutes: BusRoute[] = [
  {
    id: 'FR-01',
    name: 'FR-01',
    stops: [
      'Sohan', 'Faizabad Metro Station', 'IJP Metro Station', 'Potohar Metro Bus Station',
      'MCI Model School', 'CDA Complaint Center', 'OGTI Stop', 'Sui Gas Stop', 'PTCL I-10',
      'IESCO', 'Kurang Road Stop', 'I-10/I-11', 'Islamabad Medical Complex', 'National Police Academy',
      'Police Foundation', 'Nust Metro Station', 'NUST'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'FR-03A',
    name: 'FR-03A',
    stops: [
      'PIMS Hospital', 'PIMS Metro Station', 'Katchery', 'F-8 Markaz', 'F-9 Park',
      'Shaheen Chowk', 'Bahria University', 'Naval Complex', 'Faisal Masjid',
      'Parveen Shakir Road', 'Kohsar Road', 'F-7 Markaz', 'Flower Market'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'FR-04',
    name: 'FR-04',
    stops: [
      'PIMS Hospital', 'Children Hospital', 'Rescue 15', 'Bank Colony', 'Salai Centre',
      'Sitara Market', 'Pully Stop', 'Iqbal Hall', 'G-6/1,2', 'Melody Market',
      'Abpara Market', 'Youth Hostel', 'Metropolitan Corporation', 'ICB College',
      'NADRA Chowk', 'Lodges Park', 'Sukh Chayn Park', 'Ministry of Foreign Affairs',
      'Radio Pakistan', 'National Library', 'Secretariate Police Station',
      'Diplomatic Enclave Gate 4', 'Aiwan e Sadar Colony', 'Muslim Colony', 'Bari Imam'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'FR-05',
    name: 'FR-05',
    stops: [
      'Police Foundation', 'G-10 Metro Station', 'Sunday Bazar', 'G10/G11',
      'Sumbal Road', 'Khayaban-e-Iqbal', 'NPF Housing Society', 'Multy Stop',
      'Islamabad International Hospital', 'D-12 Service Road', 'IESCO D-12',
      'D-12 Markaz', 'D-12'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'FR-07',
    name: 'FR-07',
    stops: [
      'PIMS Hospital', 'Children Hospital', 'NORI Hospital', 'Dental Hospital',
      'G-8 Markaz', 'Development Park', 'Chaman Metro Station', 'Karachi Company',
      'G-9 Markaz', 'Police Flats', 'College Morh', 'G-10 Markaz', 'PHA Flats',
      'Tanki Stop', 'G-10/G-11', 'Institute of Modern Studies', 'G-11 Markaz',
      'Mehrabad', 'Nust Metro Station', 'Bar Council', 'A.K Bari Road',
      'Police Foundation Metro Station'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'FR-08A',
    name: 'FR-08A',
    stops: [
      'PIMS', 'TNT', 'Zero Point', 'CDA', 'Aabpara', 'Foreign Affairs Office',
      'Kashmir Chowk', 'Rawal Dam Chowk', 'Rawal Town', 'School Board Stop',
      'Rawal Dam Colony', 'NARC Colony', 'NIH Allergy Center', 'Shahzad Town',
      'Park View City', 'Green Avenue', 'Chatta Bakhtawar', 'Hostel City',
      'COMSATS University', 'Tamma Stop', 'Capt. Naeem Tufail Shaheed Chowk'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'FR-08C',
    name: 'FR-08C',
    stops: [
      'PIMS Hospital', 'TNT', 'H-8', 'Kachnar Park I-8', 'Faizabad',
      'ITP Driving License Centre', 'Margalla Town', 'Garden Avenue', 'Rawal Town',
      'School Board Stop', 'Rawal Dam Colony', 'N.A.R.C Colony', 'N.I.H Allergy Center',
      'Shahzad Town', 'Park View City', 'Green Avenue', 'Chatta Bakhtawar',
      'Hostel City', 'COMSATS University', 'Tamma Stop', 'Capt. Naeem Tufail Shaheed Chowk'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'FR-09',
    name: 'FR-09',
    stops: [
      'Sohan', 'Faizabad Metro Station', 'IJP Metro Station', 'Pindora Chungi',
      'Katarian Chungi', 'Katarian Pull', 'CDA Stop', 'Pully Stop', 'Mandi Morh',
      'Fauji Colony', 'Carriage Factory', 'Westridge', 'CTTI', 'Social Security Hospital',
      'British Homes', 'Pir Wadahi Morh', 'Kohinoor Mill Colony', 'Kohinoor Meel'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'FR-10',
    name: 'FR-10',
    stops: [
      'Golra Mor Metro Station', 'N-5 Metro Station', '26 No. Chungi', 'G-15/F-15',
      'Tarnol', 'Safia Road', 'Sara-e-Kharboza', 'Dhok Paracha', 'D-17', 'Sangjani',
      'B-17 Gate No. 1', 'B-17 Gate No. 2', 'Margalla', 'Taxila Bypass',
      'Wahdat Colony', 'Timber Market', 'Taxila'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'FR-11',
    name: 'FR-11',
    stops: [
      'N5 metro station', 'Motorway Chowk', 'Nust EME College', 'Golra mor Chowk',
      'IMCG st 40 I-14', 'Ripah international University', 'St 32 14/4',
      'Mian Chowk I-14', 'Fast Academy Shaheed Chowk'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'FR-14',
    name: 'FR-14',
    stops: [
      'Barakaho', 'Shahdra', 'Malpur', 'Lake-view Park', 'Dhokri Stop',
      'Kashmir Chowk', 'Rawal Dam Chowk', 'Garden Avenue', 'Margla Town',
      'ITP Driving License Center', 'Sohan', 'Faiz Abad Metro Station',
      'IJP Metro Station', 'Pandora Chongi', 'Katarian Chongi', 'Katarian Pull',
      'CDA Stop', 'Pull Stop', 'Mandi Morr'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'FR-14A',
    name: 'FR-14A',
    stops: [
      'Barakaho Jilani Terminal', 'Col. Amanullah Road', 'Athal Chowk',
      'Barakaho Bazar', 'Jaggi Stop', 'Bhera Pull', 'Imtiaz Mart', 'Nayi Abadi',
      'Shahpur Link Road', 'Traders Colony', 'Akbar Niazi Hospital', 'Pullgrah',
      'Dhok Badam', 'Punjab College', 'Alwadi Colony', 'Satra Meel'
    ],
    isActive: true,
    status: 'active'
  }
];

// Sample news updates
const initialNewsUpdates: NewsUpdate[] = [
  {
    id: '1',
    message: 'Route FR-01 will operate with limited capacity today',
    timestamp: new Date(),
    isUrgent: false
  },
  {
    id: '2',
    message: 'FR-10 service temporarily suspended due to road maintenance',
    timestamp: new Date(),
    isUrgent: true
  }
];

export const BusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [busRoutes, setBusRoutes] = useState<BusRoute[]>(() => {
    const saved = localStorage.getItem('busRoutes');
    return saved ? JSON.parse(saved) : initialBusRoutes;
  });
  
  const [newsUpdates, setNewsUpdates] = useState<NewsUpdate[]>(() => {
    const saved = localStorage.getItem('newsUpdates');
    return saved ? JSON.parse(saved) : initialNewsUpdates;
  });
  
  const [favoriteRoutes, setFavoriteRoutes] = useState<FavoriteRoute[]>(() => {
    const saved = localStorage.getItem('favoriteRoutes');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [recentSearches, setRecentSearches] = useState<{from: string, to: string}[]>(() => {
    const saved = localStorage.getItem('recentSearches');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [loading, setLoading] = useState<boolean>(false);

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('busRoutes', JSON.stringify(busRoutes));
  }, [busRoutes]);

  useEffect(() => {
    localStorage.setItem('newsUpdates', JSON.stringify(newsUpdates));
  }, [newsUpdates]);
  
  useEffect(() => {
    localStorage.setItem('favoriteRoutes', JSON.stringify(favoriteRoutes));
  }, [favoriteRoutes]);
  
  useEffect(() => {
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
  }, [recentSearches]);

  // Find direct route between two stops
  const findDirectRoute = (from: string, to: string): RouteResult | null => {
    from = from.trim().toLowerCase();
    to = to.trim().toLowerCase();

    for (const route of busRoutes) {
      if (!route.isActive) continue;
      
      const fromIndex = route.stops.findIndex(
        stop => stop.toLowerCase().includes(from)
      );
      const toIndex = route.stops.findIndex(
        stop => stop.toLowerCase().includes(to)
      );

      if (fromIndex !== -1 && toIndex !== -1) {
        // Check route in both directions
        if (fromIndex < toIndex) {
          // Forward direction
          return {
            direct: true,
            routes: [{
              busId: route.id,
              busName: route.name,
              from: route.stops[fromIndex],
              to: route.stops[toIndex],
              stops: route.stops.slice(fromIndex, toIndex + 1)
            }]
          };
        } else if (fromIndex > toIndex) {
          // Reverse direction - same bus, but in opposite direction
          return {
            direct: true,
            routes: [{
              busId: route.id,
              busName: route.name,
              from: route.stops[fromIndex],
              to: route.stops[toIndex],
              stops: route.stops.slice(toIndex, fromIndex + 1).reverse()
            }]
          };
        }
      }
    }
    return null;
  };

  // Improved algorithm to find connecting routes (requires changing buses)
  const findConnectingRoutes = (from: string, to: string): RouteResult[] => {
    from = from.trim().toLowerCase();
    to = to.trim().toLowerCase();
    
    // Find all routes that contain the "from" and "to" stops
    const fromRoutes: {routeId: string, routeName: string, stopIndex: number, stop: string}[] = [];
    const toRoutes: {routeId: string, routeName: string, stopIndex: number, stop: string}[] = [];
    
    busRoutes.forEach(route => {
      if (!route.isActive) return;
      
      route.stops.forEach((stop, index) => {
        if (stop.toLowerCase().includes(from)) {
          fromRoutes.push({
            routeId: route.id,
            routeName: route.name,
            stopIndex: index,
            stop
          });
        }
        if (stop.toLowerCase().includes(to)) {
          toRoutes.push({
            routeId: route.id, 
            routeName: route.name,
            stopIndex: index,
            stop
          });
        }
      });
    });
    
    // Try to find single-transfer routes (user needs to change bus once)
    const singleTransferRoutes: RouteResult[] = [];
    
    for (const fromRoute of fromRoutes) {
      for (const toRoute of toRoutes) {
        // Skip if the same route - we already checked direct routes
        if (fromRoute.routeId === toRoute.routeId) continue;
        
        const fromRouteFull = busRoutes.find(r => r.id === fromRoute.routeId)!;
        const toRouteFull = busRoutes.find(r => r.id === toRoute.routeId)!;
        
        // Check for common transfer points
        const transferPoints: {
          transferStop: string, 
          fromRouteStopIndex: number, 
          toRouteStopIndex: number
        }[] = [];
        
        // Find all potential transfer points
        fromRouteFull.stops.forEach((fromStop, fromStopIndex) => {
          const toRouteStopIndex = toRouteFull.stops.findIndex(
            toStop => toStop.toLowerCase() === fromStop.toLowerCase()
          );
          
          if (toRouteStopIndex !== -1) {
            transferPoints.push({
              transferStop: fromStop,
              fromRouteStopIndex: fromStopIndex,
              toRouteStopIndex
            });
          }
        });
        
        for (const transfer of transferPoints) {
          // Ensure path makes sense in forward direction
          if (
            fromRoute.stopIndex < transfer.fromRouteStopIndex && 
            transfer.toRouteStopIndex < toRoute.stopIndex
          ) {
            singleTransferRoutes.push({
              direct: false,
              routes: [
                {
                  busId: fromRouteFull.id,
                  busName: fromRouteFull.name,
                  from: fromRouteFull.stops[fromRoute.stopIndex],
                  to: transfer.transferStop,
                  stops: fromRouteFull.stops.slice(
                    fromRoute.stopIndex,
                    transfer.fromRouteStopIndex + 1
                  )
                },
                {
                  busId: toRouteFull.id,
                  busName: toRouteFull.name,
                  from: transfer.transferStop,
                  to: toRouteFull.stops[toRoute.stopIndex],
                  stops: toRouteFull.stops.slice(
                    transfer.toRouteStopIndex,
                    toRoute.stopIndex + 1
                  )
                }
              ]
            });
          }
          // Ensure path makes sense in reverse direction for first bus
          else if (
            fromRoute.stopIndex > transfer.fromRouteStopIndex && 
            transfer.toRouteStopIndex < toRoute.stopIndex
          ) {
            singleTransferRoutes.push({
              direct: false,
              routes: [
                {
                  busId: fromRouteFull.id,
                  busName: fromRouteFull.name,
                  from: fromRouteFull.stops[fromRoute.stopIndex],
                  to: transfer.transferStop,
                  stops: fromRouteFull.stops.slice(
                    transfer.fromRouteStopIndex,
                    fromRoute.stopIndex + 1
                  ).reverse()
                },
                {
                  busId: toRouteFull.id,
                  busName: toRouteFull.name,
                  from: transfer.transferStop,
                  to: toRouteFull.stops[toRoute.stopIndex],
                  stops: toRouteFull.stops.slice(
                    transfer.toRouteStopIndex,
                    toRoute.stopIndex + 1
                  )
                }
              ]
            });
          }
          // Ensure path makes sense in reverse direction for second bus
          else if (
            fromRoute.stopIndex < transfer.fromRouteStopIndex && 
            transfer.toRouteStopIndex > toRoute.stopIndex
          ) {
            singleTransferRoutes.push({
              direct: false,
              routes: [
                {
                  busId: fromRouteFull.id,
                  busName: fromRouteFull.name,
                  from: fromRouteFull.stops[fromRoute.stopIndex],
                  to: transfer.transferStop,
                  stops: fromRouteFull.stops.slice(
                    fromRoute.stopIndex,
                    transfer.fromRouteStopIndex + 1
                  )
                },
                {
                  busId: toRouteFull.id,
                  busName: toRouteFull.name,
                  from: transfer.transferStop,
                  to: toRouteFull.stops[toRoute.stopIndex],
                  stops: toRouteFull.stops.slice(
                    toRoute.stopIndex,
                    transfer.toRouteStopIndex + 1
                  ).reverse()
                }
              ]
            });
          }
          // Ensure path makes sense in reverse direction for both buses
          else if (
            fromRoute.stopIndex > transfer.fromRouteStopIndex && 
            transfer.toRouteStopIndex > toRoute.stopIndex
          ) {
            singleTransferRoutes.push({
              direct: false,
              routes: [
                {
                  busId: fromRouteFull.id,
                  busName: fromRouteFull.name,
                  from: fromRouteFull.stops[fromRoute.stopIndex],
                  to: transfer.transferStop,
                  stops: fromRouteFull.stops.slice(
                    transfer.fromRouteStopIndex,
                    fromRoute.stopIndex + 1
                  ).reverse()
                },
                {
                  busId: toRouteFull.id,
                  busName: toRouteFull.name,
                  from: transfer.transferStop,
                  to: toRouteFull.stops[toRoute.stopIndex],
                  stops: toRouteFull.stops.slice(
                    toRoute.stopIndex,
                    transfer.toRouteStopIndex + 1
                  ).reverse()
                }
              ]
            });
          }
        }
      }
    }
    
    return singleTransferRoutes;
  };

  // New comprehensive function to find all possible routes (direct and connecting)
  const findAllRoutes = (from: string, to: string): RouteResult[] => {
    const allRoutes: RouteResult[] = [];
    
    // Find all direct routes first
    const directRoutes: RouteResult[] = [];
    
    from = from.trim().toLowerCase();
    to = to.trim().toLowerCase();
    
    // Find all direct routes
    for (const route of busRoutes) {
      if (!route.isActive) continue;
      
      const fromIndices: number[] = [];
      const toIndices: number[] = [];
      
      // Find all stops that match the from/to criteria
      route.stops.forEach((stop, index) => {
        if (stop.toLowerCase().includes(from)) {
          fromIndices.push(index);
        }
        if (stop.toLowerCase().includes(to)) {
          toIndices.push(index);
        }
      });
      
      // Generate routes for all combinations of from/to indices
      for (const fromIndex of fromIndices) {
        for (const toIndex of toIndices) {
          // Skip if same stop
          if (fromIndex === toIndex) continue;
          
          if (fromIndex < toIndex) {
            // Forward direction
            directRoutes.push({
              direct: true,
              routes: [{
                busId: route.id,
                busName: route.name,
                from: route.stops[fromIndex],
                to: route.stops[toIndex],
                stops: route.stops.slice(fromIndex, toIndex + 1)
              }]
            });
          } else if (fromIndex > toIndex) {
            // Reverse direction
            directRoutes.push({
              direct: true,
              routes: [{
                busId: route.id,
                busName: route.name,
                from: route.stops[fromIndex],
                to: route.stops[toIndex],
                stops: route.stops.slice(toIndex, fromIndex + 1).reverse()
              }]
            });
          }
        }
      }
    }
    
    // Add all direct routes
    allRoutes.push(...directRoutes);
    
    // Find all connecting routes
    const connectingRoutes = findConnectingRoutes(from, to);
    allRoutes.push(...connectingRoutes);
    
    // Sort all routes by total stops
    allRoutes.sort((a, b) => {
      const stopsA = a.routes.reduce((total, route) => total + route.stops.length - 1, 0);
      const stopsB = b.routes.reduce((total, route) => total + route.stops.length - 1, 0);
      return stopsA - stopsB;
    });
    
    return allRoutes;
  };

  // Add a favorite route
  const addFavoriteRoute = (from: string, to: string) => {
    const newFavorite: FavoriteRoute = {
      id: `${from}-${to}-${Date.now()}`,
      from,
      to,
      timestamp: new Date()
    };
    setFavoriteRoutes(prev => [newFavorite, ...prev]);
  };

  // Remove a favorite route
  const removeFavoriteRoute = (id: string) => {
    setFavoriteRoutes(favoriteRoutes.filter(route => route.id !== id));
  };
  
  // Add to recent searches
  const addRecentSearch = (from: string, to: string) => {
    const newSearch = { from, to };
    
    // Remove if already exists to avoid duplicates
    const filteredSearches = recentSearches.filter(
      search => !(search.from === from && search.to === to)
    );
    
    // Add to the beginning and limit to 5 recent searches
    setRecentSearches([newSearch, ...filteredSearches].slice(0, 5));
  };

  // Add a new bus route
  const addBusRoute = (route: Omit<BusRoute, 'id'>) => {
    const newRoute: BusRoute = {
      ...route,
      id: route.name,
      isActive: true
    };
    setBusRoutes([...busRoutes, newRoute]);
  };

  // Update a bus route
  const updateBusRoute = (id: string, updates: Partial<BusRoute>) => {
    setBusRoutes(busRoutes.map(route => 
      route.id === id ? { ...route, ...updates } : route
    ));
  };

  // Delete a bus route
  const deleteBusRoute = (id: string) => {
    setBusRoutes(busRoutes.filter(route => route.id !== id));
  };

  // Add a news update
  const addNewsUpdate = (update: Omit<NewsUpdate, 'id' | 'timestamp'>) => {
    const newUpdate: NewsUpdate = {
      ...update,
      id: Date.now().toString(),
      timestamp: new Date()
    };
    setNewsUpdates([newUpdate, ...newsUpdates]);
  };

  // Delete a news update
  const deleteNewsUpdate = (id: string) => {
    setNewsUpdates(newsUpdates.filter(update => update.id !== id));
  };

  return (
    <BusContext.Provider value={{
      busRoutes,
      setBusRoutes,
      newsUpdates,
      setNewsUpdates,
      loading,
      setLoading,
      findDirectRoute,
      findConnectingRoutes,
      addBusRoute,
      updateBusRoute,
      deleteBusRoute,
      addNewsUpdate,
      deleteNewsUpdate,
      favoriteRoutes,
      addFavoriteRoute,
      removeFavoriteRoute,
      recentSearches,
      addRecentSearch,
      findAllRoutes
    }}>
      {children}
    </BusContext.Provider>
  );
};

export const useBus = () => {
  const context = useContext(BusContext);
  if (context === undefined) {
    throw new Error('useBus must be used within a BusProvider');
  }
  return context;
};
