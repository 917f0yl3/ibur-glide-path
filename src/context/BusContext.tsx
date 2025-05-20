import React, { createContext, useContext, useState, useEffect } from 'react';

// Define types for our data
export type BusStop = string;

export type RouteCategory = 'Red Line' | 'Green Line' | 'Orange Line' | 'Blue Line' | 'FR Line' | 'Shuttle Services' | 'Others';

export type BusRoute = {
  id: string;
  name: string;
  stops: BusStop[];
  isActive?: boolean;
  status?: 'active' | 'trial' | 'unavailable' | 'suspended' | 'terminated' | 'upcoming';
  color?: string;
  fare?: string;
  type?: string;
  category?: RouteCategory;
  order?: number;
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
  findAllRoutes: (from: string, to: string) => RouteResult[];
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
  reorderRoutes: (routeIds: string[]) => void;
};

const BusContext = createContext<BusContextType | undefined>(undefined);

// Initial bus route data with updated routes
const initialBusRoutes: BusRoute[] = [
  {
    id: 'FR-01',
    name: 'FR-01',
    stops: [
      'Khanna Pull', 'Kuri Road', 'Iqbal Town', 'Dhoke Kala Khan', 'Sohan',
      'Faizabad Metro Station', 'IJP Metro Station', 'Potohar Metro Station',
      'MCI Model School', 'CDA Complaint Center', 'OGTI Stop', 'Sui Gas Stop',
      'PTCL I-10', 'IESCO I-10 Markaz', 'Korang Road', 'Mandi Morh', 'Laila Road', 
      'Metro Cash and Carry', 'Islamabad Medical Complex', 'Islamabad International University', 
      'FAST University', 'Police Lines', 'Faqir lpi Road North', 'NUST Metro Station'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 1
  },
  {
    id: 'FR-02',
    name: 'FR-02',
    stops: [],
    isActive: false,
    status: 'suspended',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 2
  },
  {
    id: 'FR-03A',
    name: 'FR-03A',
    stops: [
      'PIMS Hospital', 'PIMS Metro Station', 'F-8 Katchery', 'F-8 Markaz', 'Ravi Gate F-9',
      'Shaheen Chowk', 'Bahria University', 'Naval Complex', 'Faisal Masjid'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 3
  },
  {
    id: 'FR-3B',
    name: 'FR-3B',
    stops: [],
    isActive: false,
    status: 'upcoming',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 4
  },
  {
    id: 'FR-04',
    name: 'FR-04',
    stops: [
      'PIMS Hospital', 'Children Hospital', 'Rescue 15', 'Bank Colony', 'Salai Centre',
      'Sitara Market', 'Pully Stop', 'Iqbal Hall', 'G-6/12', 'Melody Market',
      'Abpara Market', 'Youth Hostel', 'Metropolitan Corporation', 'ICB College',
      'NADRA Chowk', 'Lodges Park', 'Sukh Chayn Park', 'Ministry of Foreign Affairs',
      'Radio Pakistan', 'National Library', 'Secretariate Police Station',
      'Diplomatic Enclave Gate 4', 'Aiwan e Sadar Colony', 'Muslim Colony', 'Bari Imam'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 5
  },
  {
    id: 'FR-04A',
    name: 'FR-04A',
    stops: [
      'Bari Imam', 'Muhallah Noori Bagh', 'Community Health Centre', 'D-Type Quaid-e-Azam Colony',
      'C-Type Quaid-e-Azam Colony', 'Bab-ul-Quaid', 'Quaid-e-Azam University'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 6
  },
  {
    id: 'FR-05',
    name: 'FR-05',
    stops: [],
    isActive: false,
    status: 'terminated',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 7
  },
  {
    id: 'FR-06',
    name: 'FR-06',
    stops: [
      'PIMS Hospital', 'Tipu Market', 'Ibn-e-Sina Metro Station', 'Chaman Metro Station', 'G-9/4 Park',
      'G-9 Markaz', 'IESCO Grid Station G-9', 'Ibn-e-Sina Road G-9', 'F-9 Park Ravi Gate',
      'Shaheen Chowk', 'F-9 Khyber Gate', 'PAF Hospital', 'Pakistan Gate DCI',
      'Maroof International Hospital', 'F-10 Markaz', 'IMCB F-10/4', 'F-10/F-11 Greenbelt',
      'Barki Road F-11', 'F-11 Markaz', 'OPF Colony', 'Golra Shareef F-11', 'Golra Shareef E-11'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 8
  },
  {
    id: 'FR-07',
    name: 'FR-07',
    stops: [
      'PIMS Hospital', 'Children Hospital', 'NORI Hospital', 'Dental Hospital',
      'G-8 Markaz', 'Development Park', 'Chaman Metro Station', 'G9/4 Park',
      'Karachi Company', 'G-9 Markaz', 'Police Flats', 'College Morh',
      'G-10 Markaz', 'PHA Flats', 'Tanki Stop', 'Green belt G-10/G-11',
      'Institute of Modern Studies', 'G-11 Markaz', 'Mehrabad', 'NUST Metro Station'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 9
  },
  {
    id: 'FR-08A',
    name: 'FR-08A',
    stops: [
      'PIMS Hospital', 'Zero Point (Pak Monument)', 'CDA Stop', 'Aabpara', 'Foreign Office',
      'Kashmir Chowk', 'Rawal Chowk', 'Rawal Town', 'School Board Stop', 'Rawal Dam Colony',
      'NARC Colony', 'NIH Allergy Center', 'Shahzad Town', 'Park View (Kuri Road)',
      'Green Avenue', 'Chatta Bakhtawar', 'Hostel City', 'COMSATS University',
      'Tamma Stop', 'Tramri Chowk'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 10
  },
  {
    id: 'FR-8B',
    name: 'FR-8B',
    stops: [],
    isActive: false,
    status: 'upcoming',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 11
  },
  {
    id: 'FR-08C',
    name: 'FR-08C',
    stops: [
      'PIMS Hospital', 'T&T', 'H-8 / Shakarparia', 'I-8 / Parade Ground', 'Faizabad Interchange',
      'ITP Driving License Centre', 'Margalla Town', 'Garden Avenue', 'Rawal Chowk',
      'Rawal Town', 'School Board Stop', 'Rawal Dam Colony', 'NARC Colony',
      'NIH Allergy Center', 'Shahzad Town', 'Park View (Kuri Road)', 'Green Avenue',
      'Chatta Bakhtawar', 'Hostel City', 'COMSATS University', 'Tamma Stop', 'Tramri Chowk'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 12
  },
  {
    id: 'FR-09',
    name: 'FR-09',
    stops: [
      'Khanna Pul', 'Zia Masjid', 'Kuri Road', 'Iqbal Town', 'Dhoke Kala Khan', 'Sohan',
      'Faizabad Metro Station', 'IJP Metro Station', 'Pindora Chungi', 'Katarian Chungi',
      'Katarian Pull', 'CDA Stop', 'Pully Stop', 'Mandi Morh', 'Fauji Colony',
      'Carriage Factory', 'CTTI', 'Westridge', 'Social Security Hospital', 'British Homes',
      'Pir Wadahi Morh', 'Kohinoor Mill Colony', 'Kohinoor Mill', 'Golra Morh Chowk',
      'Golra Morh Metro Station'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 13
  },
  {
    id: 'FR-10',
    name: 'FR-10',
    stops: [
      'Golra Morh Metro Station', 'G-13 Metro Station', 'NUST Metro Station', 'A.K Brohi Road',
      'G-11 Markaz', 'Federal Govt College F-11', 'F-11 Markaz', 'OPF Colony',
      'Golra Shareef F-11', 'NPF Society Gate', 'Multy Gate', 'Islamabad International Hospital (E-11/2)',
      'D-12 Service Road', 'IESCO D-12', 'D-12 Markaz', 'Sangjani', 'B-17 Gate No.1',
      'B-17 Gate No.2', 'Taxilla Bypass', 'Wahdat Colony', 'Timber Market', 'Taxilla Highway Stop'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 14
  },
  {
    id: 'FR-11',
    name: 'FR-11',
    stops: [
      'Golra Morh Metro Station', 'Golra Morh Chowk', 'IMCG I-14', 'Riphah Int University',
      'Main Road - St.32 Chowk', 'Main Chowk', 'Shaheed Chowk I-14', 'Hail & Ride I-15',
      'Rana Chowk', 'PHA Flats', 'Noon (S.R.W) I-16'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 15
  },
  {
    id: 'FR-12',
    name: 'FR-12',
    stops: [
      'Taxilla Highway Stop', 'University of Wah', 'Wah Barrier 2', 'Gulshan-e-Anwar',
      'Jinnah Colony', 'New City Phase 1', 'Losar Sharfo', 'New City Phase 2',
      'Bahtar Morh', 'Wah Model Town Phase 1', 'Wah Model Town Phase 2', 'Swedish College',
      'Malakand Stop', 'Basti', 'Sabri Gali', 'Wah Barrier 3', 'Ahmad Nagar',
      'Shah Wali Colony Road', 'Cement Factory Road', 'Dhok Dhollian', 'WAPDA Colony',
      'Hassan Abdal', 'Tipu Sultan Chowk'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 16
  },
  {
    id: 'FR-13',
    name: 'FR-13',
    stops: [
      'Golra Morh Metro Station', 'N-5 Metro Station', 'Mumtaz City', 'Airport Enclave',
      'Madni Chowk', 'Dhuma', 'PECHS', 'Mohri Patak', 'Dhoke Miskeen', 'Mangial',
      'Graceland Housing Society', 'Doiyan', 'Qutbal', 'Bangu Chowk', 'Afridi Bagh',
      'Hattar', 'Hattar Choki', 'Garhi Hansu Khan', 'The Avenue 03', 'Akram City',
      'Civil City Road', 'Fateh Jhang'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 17
  },
  {
    id: 'FR-14',
    name: 'FR-14',
    stops: [
      'Jillani Stop (Bharakau)', 'Shahdara', 'Malpur', 'Lake View Park', 'Kashmir Chowk',
      'Rawal Chowk', 'Garden Avenue', 'Margalla Town', 'ITP Driving License Center',
      'Sohan', 'Faizabad Metro Station', 'IJP Metro Station', 'Pindora Chungi',
      'Katarian Chungi', 'Katarian Pull', 'CDA Stop', 'Pull Stop', 'Mandi Morh'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 18
  },
  {
    id: 'FR-14A',
    name: 'FR-14A',
    stops: [
      'Jillani Stop (Bharakau)', 'Col. Amanullah Road', 'Athal Chowk', 'Ghugi',
      'Bhera Pull', 'Imtiaz Mart', 'Akbar Niazi Hospital', 'Punjab College',
      'Alwadi Colony', 'Satra Meel'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 19
  },
  {
    id: 'FR-15',
    name: 'FR-15',
    stops: [
      'Khanna Pul', 'Fazia', 'Gangal', 'Karal Chowk', 'Gullberg', 'Tuth Stop',
      'PWD Housing Society', 'Sohan Garden E Block', 'Sohan Garden G Block',
      'Sohan Garden H Block', 'River Garden', 'Kaak Pul', 'DHA Gate 8',
      'DHA Gate 7', 'Suparco', 'T-Chowk'
    ],
    isActive: true,
    status: 'active',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 20
  },
  {
    id: 'FR-16',
    name: 'FR-16',
    stops: [],
    isActive: false,
    status: 'upcoming',
    type: 'FR',
    color: '#0ea5e9',
    category: 'FR Line',
    order: 21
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
    status: 'active',
    category: 'Red Line',
    order: 1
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
    status: 'active',
    category: 'Orange Line',
    order: 1
  },
  {
    id: 'BLUE-LINE',
    name: 'Blue Line',
    type: 'BRT',
    fare: 'Rs.50/-',
    color: '#000053',
    stops: [
      'PIMS Hospital',
      'PIMS Metro Station',
      'Children\'s Hospital',
      'G-8/ G-7',
      'H-8/ Shakarparian',
      'I-8 Parade Ground',
      'Sohan',
      'Dhoke Kala Khan',
      'Iqbal Town',
      'Kuri Road',
      'Zia Masjid',
      'Khanna Pul',
      'Fazaia',
      'Gangal',
      'Koral Chowk',
      'Gulberg'
    ],
    isActive: true,
    status: 'active',
    category: 'Blue Line',
    order: 1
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
    status: 'active',
    category: 'Shuttle Services',
    order: 1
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
    status: 'active',
    category: 'Green Line',
    order: 1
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

  // Add a route reordering function
  const reorderRoutes = (routeIds: string[]) => {
    const reorderedRoutes = [...busRoutes];
    
    // Update order based on new positions
    routeIds.forEach((id, index) => {
      const routeIndex = reorderedRoutes.findIndex(r => r.id === id);
      if (routeIndex !== -1) {
        reorderedRoutes[routeIndex] = {
          ...reorderedRoutes[routeIndex],
          order: index + 1
        };
      }
    });
    
    // Sort by the new order values
    reorderedRoutes.sort((a, b) => (a.order || 999) - (b.order || 999));
    
    setBusRoutes(reorderedRoutes);
  };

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
        if (fromIndex < toIndex) {
          return {
            direct: true,
            routes: [{
              busId: route.id,
              busName: route.name,
              from: route.stops[fromIndex],
              to: route.stops[toIndex],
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
              from: route.stops[fromIndex],
              to: route.stops[toIndex],
              stops: route.stops.slice(toIndex, fromIndex + 1).reverse(),
              color: route.color
            }]
          };
        }
      }
    }
    return null;
  };

  const findConnectingRoutes = (from: string, to: string): RouteResult[] => {
    // ... keep existing code (findConnectingRoutes logic)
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
    
    for (const fromRoute of fromRoutes) {
      for (const toRoute of toRoutes) {
        if (fromRoute.routeId === toRoute.routeId) continue;
        
        const fromRouteFull = busRoutes.find(r => r.id === fromRoute.routeId)!;
        const toRouteFull = busRoutes.find(r => r.id === toRoute.routeId)!;
        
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
    
    return allRoutes;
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
    // Find the highest order for the category
    const highestOrder = Math.max(...busRoutes
      .filter(r => r.category === route.category)
      .map(r => r.order || 0), 0);

    const newRoute: BusRoute = {
      ...route,
      id: route.name,
      isActive: true,
      order: highestOrder + 1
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
      findAllRoutes,
      reorderRoutes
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
