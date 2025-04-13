import React, { createContext, useContext, useState, useEffect } from 'react';

// Define types for our data
export type BusStop = string;

export type BusRoute = {
  id: string;
  name: string;
  stops: BusStop[];
  isActive?: boolean;
  status?: 'active' | 'trial' | 'unavailable' | 'suspended';
  color?: string;
  fare?: string;
  type?: string;
};

export type RouteResult = {
  direct: boolean;
  routes: {
    busId: string;
    busName: string;
    from: BusStop;
    to: BusStop;
    stops: BusStop[];
    color?: string;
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
    status: 'active',
    type: 'FR',
    color: '#0ea5e9'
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
    status: 'active',
    type: 'FR',
    color: '#0ea5e9'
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
    status: 'active',
    type: 'FR',
    color: '#0ea5e9'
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
    status: 'active',
    type: 'FR',
    color: '#0ea5e9'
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
    status: 'active',
    type: 'FR',
    color: '#0ea5e9'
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
    status: 'active',
    type: 'FR',
    color: '#0ea5e9'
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
    status: 'active',
    type: 'FR',
    color: '#0ea5e9'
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
    status: 'active',
    type: 'FR',
    color: '#0ea5e9'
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
    status: 'active',
    type: 'FR',
    color: '#0ea5e9'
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
    status: 'active',
    type: 'FR',
    color: '#0ea5e9'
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
    status: 'active',
    type: 'FR',
    color: '#0ea5e9'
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
    status: 'active',
    type: 'FR',
    color: '#0ea5e9'
  },
  {
    id: 'RED-LINE',
    name: 'Red Line',
    type: 'BRT',
    fare: 'Rs.30/-',
    color: '#ea384c',
    stops: [
      'Saddar Metro Station',
      'Marrir Chowk Metro Station',
      'Liaquat Bagh Metro Station',
      'Committee Chowk Metro Station',
      'Waris Khan Metro Station',
      'Chandni Chowk Metro Station',
      'Rehmanabad Metro Station',
      '6th Road Metro Station',
      'Shamsabad Metro Station',
      'Faizabad Metro Station',
      'IJP Metro Station',
      'Potohar Metro Station',
      'Khayaban-e-Johar Metro Station',
      'Faiz Ahmad Faiz Metro Station',
      'Kashmir Highway Metro Station',
      'Chaman Metro Station',
      'Ibn-e-Sina Metro Station',
      'Katchery Metro Station',
      'PIMS Metro Station',
      'Stock Exchange Metro Station',
      '7th Avenue Metro Station',
      'Shaheed-e-Millat Metro Station',
      'Parade Ground Metro Station',
      'Pakistan Secretariat Metro Station'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'ORANGE-LINE',
    name: 'Orange Line',
    type: 'BRT',
    fare: 'Rs.50/-',
    color: '#F97316',
    stops: [
      'Faiz Ahmad Faiz Metro Station',
      'NHA Metro Station',
      'G-10 Highcourt Metro Station',
      'Police Foundation Metro Station',
      'NUST Metro Station',
      'G-13 Metro Station',
      'Golra Morh Metro Station',
      'N-5 Metro Station'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'AIRPORT-SHUTTLE',
    name: 'Airport Shuttle',
    type: 'Shuttle',
    fare: 'Rs.90/-',
    color: '#F2E2D0',
    stops: [
      'N-5 Metro Station',
      'Masjid Abu-al-Qasim',
      'Badhana Kalan',
      'Motorway Interchange',
      'Rakh Pind Ranjhan',
      'Islamabad International Airport'
    ],
    isActive: true,
    status: 'active'
  },
  {
    id: 'GREEN-LINE',
    name: 'Green Line',
    type: 'BRT',
    fare: 'Rs.50/-',
    color: '#22c55e',
    stops: [
      'PIMS Gate',
      'PIMS Metro Station',
      'Children\'s Hospital',
      'G-8/ G-7',
      'CDA',
      'Aabpara',
      'Foreign Office',
      'Lake View Park',
      'Malpur',
      'Shahdara',
      'Jillani, Bharakau'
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

  const findDirectRoute = (from: string, to: string): RouteResult | null => {
    from = from.trim().toLowerCase();
    to = to.trim().toLowerCase();

    for (const route of busRoutes) {
      if (!route.isActive) continue;
      
      const fromStops = route.stops.filter(stop => 
        stop.toLowerCase().includes(from)
      );
      const toStops = route.stops.filter(stop => 
        stop.toLowerCase().includes(to)
      );

      for (const fromStop of fromStops) {
        for (const toStop of toStops) {
          if (fromStop === toStop) continue;

          const fromIndex = route.stops.indexOf(fromStop);
          const toIndex = route.stops.indexOf(toStop);

          if (fromIndex !== -1 && toIndex !== -1) {
            if (fromIndex < toIndex) {
              return {
                direct: true,
                routes: [{
                  busId: route.id,
                  busName: route.name,
                  from: fromStop,
                  to: toStop,
                  stops: route.stops.slice(fromIndex, toIndex + 1),
                  color: route.color
                }]
              };
            } else if (fromIndex > toIndex) {
              return {
                direct: true,
                routes: [{
                  busId: route.id,
                  busName: route.name,
                  from: fromStop,
                  to: toStop,
                  stops: route.stops.slice(toIndex, fromIndex + 1).reverse(),
                  color: route.color
                }]
              };
            }
          }
        }
      }
    }
    return null;
  };

  const findConnectingRoutes = (from: string, to: string): RouteResult[] => {
    from = from.trim().toLowerCase();
    to = to.trim().toLowerCase();
    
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
    
    const singleTransferRoutes: RouteResult[] = [];
    
    const majorTransferHubs = [
      "PIMS Hospital", "PIMS Metro Station", "Faizabad Metro Station", 
      "IJP Metro Station", "G-9 Markaz", "Saddar", "Karachi Company", 
      "G-8 Markaz", "Aabpara", "Secretariat", "Zero Point", "F-8 Markaz"
    ];

    for (const fromRoute of fromRoutes) {
      for (const toRoute of toRoutes) {
        if (fromRoute.routeId === toRoute.routeId) continue;
        
        const fromRouteFull = busRoutes.find(r => r.id === fromRoute.routeId)!;
        const toRouteFull = busRoutes.find(r => r.id === toRoute.routeId)!;
        
        for (const hub of majorTransferHubs) {
          const fromHubIndex = fromRouteFull.stops.findIndex(
            stop => stop.toLowerCase().includes(hub.toLowerCase())
          );
          
          const toHubIndex = toRouteFull.stops.findIndex(
            stop => stop.toLowerCase().includes(hub.toLowerCase())
          );
          
          if (fromHubIndex !== -1 && toHubIndex !== -1) {
            if (fromRoute.stopIndex < fromHubIndex) {
              if (toHubIndex < toRoute.stopIndex) {
                singleTransferRoutes.push({
                  direct: false,
                  routes: [
                    {
                      busId: fromRouteFull.id,
                      busName: fromRouteFull.name,
                      from: fromRouteFull.stops[fromRoute.stopIndex],
                      to: fromRouteFull.stops[fromHubIndex],
                      stops: fromRouteFull.stops.slice(
                        fromRoute.stopIndex,
                        fromHubIndex + 1
                      ),
                      color: fromRouteFull.color
                    },
                    {
                      busId: toRouteFull.id,
                      busName: toRouteFull.name,
                      from: toRouteFull.stops[toHubIndex],
                      to: toRouteFull.stops[toRoute.stopIndex],
                      stops: toRouteFull.stops.slice(
                        toHubIndex,
                        toRoute.stopIndex + 1
                      ),
                      color: toRouteFull.color
                    }
                  ]
                });
              }
              else if (toHubIndex > toRoute.stopIndex) {
                singleTransferRoutes.push({
                  direct: false,
                  routes: [
                    {
                      busId: fromRouteFull.id,
                      busName: fromRouteFull.name,
                      from: fromRouteFull.stops[fromRoute.stopIndex],
                      to: fromRouteFull.stops[fromHubIndex],
                      stops: fromRouteFull.stops.slice(
                        fromRoute.stopIndex,
                        fromHubIndex + 1
                      ),
                      color: fromRouteFull.color
                    },
                    {
                      busId: toRouteFull.id,
                      busName: toRouteFull.name,
                      from: toRouteFull.stops[toHubIndex],
                      to: toRouteFull.stops[toRoute.stopIndex],
                      stops: toRouteFull.stops.slice(
                        toRoute.stopIndex,
                        toHubIndex + 1
                      ).reverse(),
                      color: toRouteFull.color
                    }
                  ]
                });
              }
            }
            else if (fromRoute.stopIndex > fromHubIndex) {
              if (toHubIndex < toRoute.stopIndex) {
                singleTransferRoutes.push({
                  direct: false,
                  routes: [
                    {
                      busId: fromRouteFull.id,
                      busName: fromRouteFull.name,
                      from: fromRouteFull.stops[fromRoute.stopIndex],
                      to: fromRouteFull.stops[fromHubIndex],
                      stops: fromRouteFull.stops.slice(
                        fromHubIndex,
                        fromRoute.stopIndex + 1
                      ).reverse(),
                      color: fromRouteFull.color
                    },
                    {
                      busId: toRouteFull.id,
                      busName: toRouteFull.name,
                      from: toRouteFull.stops[toHubIndex],
                      to: toRouteFull.stops[toRoute.stopIndex],
                      stops: toRouteFull.stops.slice(
                        toHubIndex,
                        toRoute.stopIndex + 1
                      ),
                      color: toRouteFull.color
                    }
                  ]
                });
              }
              else if (toHubIndex > toRoute.stopIndex) {
                singleTransferRoutes.push({
                  direct: false,
                  routes: [
                    {
                      busId: fromRouteFull.id,
                      busName: fromRouteFull.name,
                      from: fromRouteFull.stops[fromRoute.stopIndex],
                      to: fromRouteFull.stops[fromHubIndex],
                      stops: fromRouteFull.stops.slice(
                        fromHubIndex,
                        fromRoute.stopIndex + 1
                      ).reverse(),
                      color: fromRouteFull.color
                    },
                    {
                      busId: toRouteFull.id,
                      busName: toRouteFull.name,
                      from: toRouteFull.stops[toHubIndex],
                      to: toRouteFull.stops[toRoute.stopIndex],
                      stops: toRouteFull.stops.slice(
                        toRoute.stopIndex,
                        toHubIndex + 1
                      ).reverse(),
                      color: toRouteFull.color
                    }
                  ]
                });
              }
            }
          }
        }
        
        const transferPoints: {
          transferStop: string, 
          fromRouteStopIndex: number, 
          toRouteStopIndex: number
        }[] = [];
        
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
                  ),
                  color: fromRouteFull.color
                },
                {
                  busId: toRouteFull.id,
                  busName: toRouteFull.name,
                  from: transfer.transferStop,
                  to: toRouteFull.stops[toRoute.stopIndex],
                  stops: toRouteFull.stops.slice(
                    transfer.toRouteStopIndex,
                    toRoute.stopIndex + 1
                  ),
                  color: toRouteFull.color
                }
              ]
            });
          }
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
                  ).reverse(),
                  color: fromRouteFull.color
                },
                {
                  busId: toRouteFull.id,
                  busName: toRouteFull.name,
                  from: transfer.transferStop,
                  to: toRouteFull.stops[toRoute.stopIndex],
                  stops: toRouteFull.stops.slice(
                    transfer.toRouteStopIndex,
                    toRoute.stopIndex + 1
                  ),
                  color: toRouteFull.color
                }
              ]
            });
          }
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
                  ),
                  color: fromRouteFull.color
                },
                {
                  busId: toRouteFull.id,
                  busName: toRouteFull.name,
                  from: transfer.transferStop,
                  to: toRouteFull.stops[toRoute.stopIndex],
                  stops: toRouteFull.stops.slice(
                    toRoute.stopIndex,
                    transfer.toRouteStopIndex + 1
                  ).reverse(),
                  color: toRouteFull.color
                }
              ]
            });
          }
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
                  ).reverse(),
                  color: fromRouteFull.color
                },
                {
                  busId: toRouteFull.id,
                  busName: toRouteFull.name,
                  from: transfer.transferStop,
                  to: toRouteFull.stops[toRoute.stopIndex],
                  stops: toRouteFull.stops.slice(
                    toRoute.stopIndex,
                    transfer.toRouteStopIndex + 1
                  ).reverse(),
                  color: toRouteFull.color
                }
              ]
            });
          }
        }
      }
    }
    
    return singleTransferRoutes;
  };

  const findAllRoutes = (from: string, to: string): RouteResult[] => {
    const allRoutes: RouteResult[] = [];
    
    const directRoutes: RouteResult[] = [];
    
    from = from.trim().toLowerCase();
    to = to.trim().toLowerCase();
    
    for (const route of busRoutes) {
      if (!route.isActive) continue;
      
      const fromIndices: number[] = [];
      const toIndices: number[] = [];
      
      route.stops.forEach((stop, index) => {
        if (stop.toLowerCase().includes(from)) {
          fromIndices.push(index);
        }
        if (stop.toLowerCase().includes(to)) {
          toIndices.push(index);
        }
      });
      
      for (const fromIndex of fromIndices) {
        for (const toIndex of toIndices) {
          if (fromIndex === toIndex) continue;
          
          if (fromIndex < toIndex) {
            directRoutes.push({
              direct: true,
              routes: [{
                busId: route.id,
                busName: route.name,
                from: route.stops[fromIndex],
                to: route.stops[toIndex],
                stops: route.stops.slice(fromIndex, toIndex + 1),
                color: route.color
              }]
            });
          } else if (fromIndex > toIndex) {
            directRoutes.push({
              direct: true,
              routes: [{
                busId: route.id,
                busName: route.name,
                from: route.stops[fromIndex],
                to: route.stops[toIndex],
                stops: route.stops.slice(toIndex, fromIndex + 1).reverse(),
                color: route.color
              }]
            });
          }
        }
      }
    }
    
    allRoutes.push(...directRoutes);
    
    const connectingRoutes = findConnectingRoutes(from, to);
    allRoutes.push(...connectingRoutes);
    
    allRoutes.sort((a, b) => {
      const stopsA = a.routes.reduce((total, route) => total + route.stops.length - 1, 0);
      const stopsB = b.routes.reduce((total, route) => total + route.stops.length - 1, 0);
      return stopsA - stopsB;
    });
    
    const uniqueRoutes: RouteResult[] = [];
    const routeStrings = new Set();
    
    allRoutes.forEach(route => {
      const routeString = JSON.stringify(route.routes.map(r => ({
        busId: r.busId,
        from: r.from,
        to: r.to
      })));
      
      if (!routeStrings.has(routeString)) {
        routeStrings.add(routeString);
        uniqueRoutes.push(route);
      }
    });
    
    return uniqueRoutes.slice(0, Math.max(5, Math.min(uniqueRoutes.length, 8)));
  };

  const addFavoriteRoute = (from: string, to: string) => {
    const newFavorite: FavoriteRoute = {
      id: `${from}-${to}-${Date.now()}`,
      from,
      to,
      timestamp: new Date()
    };
    setFavoriteRoutes(prev => [newFavorite, ...prev]);
  };

  const removeFavoriteRoute = (id: string) => {
    setFavoriteRoutes(favoriteRoutes.filter(route => route.id !== id));
  };
  
  const addRecentSearch = (from: string, to: string) => {
    const newSearch = { from, to };
    
    const filteredSearches = recentSearches.filter(
      search => !(search.from === from && search.to === to)
    );
    
    setRecentSearches([newSearch, ...filteredSearches].slice(0, 5));
  };

  const addBusRoute = (route: Omit<BusRoute, 'id'>) => {
    const newRoute: BusRoute = {
      ...route,
      id: route.name,
      isActive: true
    };
    setBusRoutes([...busRoutes, newRoute]);
  };

  const updateBusRoute = (id: string, updates: Partial<BusRoute>) => {
    setBusRoutes(busRoutes.map(route => 
      route.id === id ? { ...route, ...updates } : route
    ));
  };

  const deleteBusRoute = (id: string) => {
    setBusRoutes(busRoutes.filter(route => route.id !== id));
  };

  const addNewsUpdate = (update: Omit<NewsUpdate, 'id' | 'timestamp'>) => {
    const newUpdate: NewsUpdate = {
      ...update,
      id: Date.now().toString(),
      timestamp: new Date()
    };
    setNewsUpdates([newUpdate, ...newsUpdates]);
  };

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
