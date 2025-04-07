
import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Activity, Users, Calendar, CalendarDays, Map, Globe, MapPin } from 'lucide-react';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, 
  TableRow 
} from './ui/table';

// This would normally come from a real backend
const mockWeeklyData = [
  { name: 'Mon', visits: 120 },
  { name: 'Tue', visits: 150 },
  { name: 'Wed', visits: 180 },
  { name: 'Thu', visits: 140 },
  { name: 'Fri', visits: 190 },
  { name: 'Sat', visits: 210 },
  { name: 'Sun', visits: 160 }
];

const mockMonthlyData = [
  { name: 'Week 1', visits: 850 },
  { name: 'Week 2', visits: 920 },
  { name: 'Week 3', visits: 780 },
  { name: 'Week 4', visits: 1050 }
];

const mockPopularRoutes = [
  { id: 1, route: 'Downtown Express', visits: 245, change: '+12%' },
  { id: 2, route: 'Airport Shuttle', visits: 198, change: '+8%' },
  { id: 3, route: 'University Line', visits: 176, change: '-3%' },
  { id: 4, route: 'Beach Connection', visits: 134, change: '+21%' },
  { id: 5, route: 'Business District', visits: 112, change: '+5%' }
];

// IP-based visitor location data (would come from real analytics in production)
const mockLocationData = [
  { country: 'United States', visitors: 482, percentage: 38.7 },
  { country: 'United Kingdom', visitors: 157, percentage: 12.6 },
  { country: 'Germany', visitors: 134, percentage: 10.7 },
  { country: 'Canada', visitors: 109, percentage: 8.7 },
  { country: 'Australia', visitors: 97, percentage: 7.8 },
  { country: 'Japan', visitors: 89, percentage: 7.1 },
  { country: 'Other', visitors: 179, percentage: 14.4 }
];

// City-level visitor data 
const mockCityData = [
  { name: 'New York', value: 120 },
  { name: 'London', value: 85 },
  { name: 'Berlin', value: 74 },
  { name: 'Tokyo', value: 56 },
  { name: 'Sydney', value: 42 },
  { name: 'Toronto', value: 38 },
  { name: 'Paris', value: 35 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

const VisitorStats = () => {
  const [currentVisitors, setCurrentVisitors] = useState(28);
  const [totalVisits, setTotalVisits] = useState(12467);
  const [timeframe, setTimeframe] = useState('weekly');
  const [chartData, setChartData] = useState(mockWeeklyData);
  const [locationView, setLocationView] = useState('country');
  
  // Simulate live visitors changing
  useEffect(() => {
    const interval = setInterval(() => {
      const randomChange = Math.floor(Math.random() * 5) - 2; // -2 to +2
      setCurrentVisitors(prev => Math.max(15, Math.min(50, prev + randomChange)));
    }, 15000); // Update every 15 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  // Update chart data when timeframe changes
  useEffect(() => {
    setChartData(timeframe === 'weekly' ? mockWeeklyData : mockMonthlyData);
  }, [timeframe]);
  
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Total Visit Stats */}
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-medium text-gray-900">Total Visits</h3>
            <Activity className="h-5 w-5 text-bus-primary" />
          </div>
          
          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-3xl font-bold text-gray-900">{totalVisits.toLocaleString()}</p>
              <p className="text-sm text-gray-500">Total app visits</p>
            </div>
            <div className="px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">
              +8.2% this month
            </div>
          </div>
        </div>
        
        {/* Live Visitors Stats */}
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-medium text-gray-900">Live Visitors</h3>
            <Users className="h-5 w-5 text-bus-primary" />
          </div>
          
          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-3xl font-bold text-gray-900">{currentVisitors}</p>
              <p className="text-sm text-gray-500">Current active users</p>
            </div>
            <div className="flex items-center text-red-500 text-sm">
              <div className="h-2 w-2 rounded-full bg-green-500 mr-1 animate-pulse"></div>
              Live
            </div>
          </div>
        </div>
      </div>
      
      {/* Traffic over time */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-3 sm:mb-0">Traffic Overview</h3>
          
          <RadioGroup 
            value={timeframe}
            onValueChange={setTimeframe}
            className="flex gap-3"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="weekly" id="weekly" />
              <label htmlFor="weekly" className="flex items-center text-sm font-medium">
                <Calendar className="h-4 w-4 mr-1" />
                Weekly
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="monthly" id="monthly" />
              <label htmlFor="monthly" className="flex items-center text-sm font-medium">
                <CalendarDays className="h-4 w-4 mr-1" />
                Monthly
              </label>
            </div>
          </RadioGroup>
        </div>
        
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            {timeframe === 'weekly' ? (
              <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="visits" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : (
              <LineChart data={chartData} margin={{ top: 5, right: 5, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="visits" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
      
      {/* Visitor Locations - NEW SECTION */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <Globe className="h-5 w-5 text-bus-primary mr-2" />
              Visitor Locations
            </h3>
            
            <RadioGroup 
              value={locationView}
              onValueChange={setLocationView}
              className="flex gap-3"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="country" id="country" />
                <label htmlFor="country" className="flex items-center text-sm font-medium">
                  <Globe className="h-4 w-4 mr-1" />
                  Countries
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="city" id="city" />
                <label htmlFor="city" className="flex items-center text-sm font-medium">
                  <MapPin className="h-4 w-4 mr-1" />
                  Cities
                </label>
              </div>
            </RadioGroup>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="p-4 border-r border-gray-100">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={locationView === 'country' ? mockLocationData : mockCityData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey={locationView === 'country' ? "visitors" : "value"}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {(locationView === 'country' ? mockLocationData : mockCityData).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="p-4">
            <h4 className="text-sm font-medium text-gray-700 mb-3">
              {locationView === 'country' ? 'Top Countries' : 'Top Cities'}
            </h4>
            <div className="space-y-2">
              {(locationView === 'country' ? mockLocationData : mockCityData).map((location, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div 
                      className="w-3 h-3 rounded-full mr-2" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    ></div>
                    <span className="text-sm text-gray-600">
                      {locationView === 'country' ? location.country : location.name}
                    </span>
                  </div>
                  <div className="text-sm font-medium">
                    {locationView === 'country' 
                      ? `${location.visitors} (${location.percentage}%)`
                      : location.value
                    }
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="text-xs text-gray-500">
                <p className="flex items-center"><MapPin className="h-3 w-3 mr-1" /> IP-based geolocation</p>
                <p className="mt-1">Data collected from visitor IP addresses. This provides accurate insights into your app's global reach.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Popular routes */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Most Popular Routes</h3>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Route Name</TableHead>
              <TableHead className="text-right">Visits</TableHead>
              <TableHead className="text-right">Change</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockPopularRoutes.map(route => (
              <TableRow key={route.id}>
                <TableCell className="font-medium">{route.route}</TableCell>
                <TableCell className="text-right">{route.visits}</TableCell>
                <TableCell className={`text-right ${
                  route.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                }`}>{route.change}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default VisitorStats;
