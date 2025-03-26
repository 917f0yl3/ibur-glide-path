import React, { useState, useEffect } from 'react';
import { 
  BusFront, PlusCircle, Info, Save, Trash2, AlertCircle, Edit,
  Check, X, ArrowLeft, LogOut, Users, TrendingUp, Calendar, Filter
} from 'lucide-react';
import { useBus } from '../context/BusContext';
import { Badge } from "./ui/badge";

interface AdminDashboardProps {
  onLogout: () => void;
}

type TabType = 'routes' | 'news' | 'stats';
type TimeFilterType = 'daily' | 'weekly' | 'monthly' | 'all';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const { 
    busRoutes, 
    newsUpdates, 
    addBusRoute, 
    updateBusRoute, 
    deleteBusRoute,
    addNewsUpdate,
    deleteNewsUpdate
  } = useBus();
  
  const [activeTab, setActiveTab] = useState<TabType>('routes');
  const [timeFilter, setTimeFilter] = useState<TimeFilterType>('daily');
  
  // Route management state
  const [isAddingRoute, setIsAddingRoute] = useState(false);
  const [editingRouteId, setEditingRouteId] = useState<string | null>(null);
  const [newRouteName, setNewRouteName] = useState('');
  const [newRouteStops, setNewRouteStops] = useState('');
  const [newRouteStatus, setNewRouteStatus] = useState<'active' | 'unavailable' | 'suspended'>('active');
  
  // News management state
  const [isAddingNews, setIsAddingNews] = useState(false);
  const [newNewsMessage, setNewNewsMessage] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  
  // Statistics state
  const [totalVisits, setTotalVisits] = useState(0);
  const [liveVisitors, setLiveVisitors] = useState(0);
  const [dailyVisits, setDailyVisits] = useState<number[]>([]);
  const [weeklyVisits, setWeeklyVisits] = useState<number[]>([]);
  const [monthlyVisits, setMonthlyVisits] = useState<number[]>([]);

  useEffect(() => {
    // Simulate fetching statistics data
    const fetchVisitData = () => {
      // Generate random data for demonstration purposes
      setTotalVisits(Math.floor(10000 + Math.random() * 5000));
      setLiveVisitors(Math.floor(10 + Math.random() * 50));
      
      setDailyVisits(Array.from({ length: 24 }, () => Math.floor(Math.random() * 100)));
      setWeeklyVisits(Array.from({ length: 7 }, () => Math.floor(100 + Math.random() * 300)));
      setMonthlyVisits(Array.from({ length: 30 }, () => Math.floor(500 + Math.random() * 1500)));
    };
    
    fetchVisitData();
    
    // Simulate live visitors updates
    const interval = setInterval(() => {
      setLiveVisitors(prev => {
        const change = Math.floor(Math.random() * 5) - 2; // Random change between -2 and +2
        return Math.max(5, prev + change); // Ensure minimum 5 visitors
      });
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const handleAddRoute = () => {
    if (!newRouteName || !newRouteStops) return;
    
    const stops = newRouteStops.split('\n').map(stop => stop.trim()).filter(Boolean);
    
    addBusRoute({
      name: newRouteName,
      stops: stops,
      isActive: true,
      status: newRouteStatus
    });
    
    resetRouteForm();
  };

  const handleUpdateRoute = () => {
    if (!editingRouteId || !newRouteName || !newRouteStops) return;
    
    const stops = newRouteStops.split('\n').map(stop => stop.trim()).filter(Boolean);
    
    updateBusRoute(editingRouteId, {
      name: newRouteName,
      stops: stops,
      status: newRouteStatus
    });
    
    resetRouteForm();
  };

  const handleDeleteRoute = (routeId: string) => {
    if (window.confirm('Are you sure you want to delete this route?')) {
      deleteBusRoute(routeId);
    }
  };

  const handleEditRoute = (routeId: string) => {
    const route = busRoutes.find(r => r.id === routeId);
    if (route) {
      setEditingRouteId(routeId);
      setNewRouteName(route.name);
      setNewRouteStops(route.stops.join('\n'));
      setNewRouteStatus(route.status || 'active');
      setIsAddingRoute(true);
    }
  };

  const resetRouteForm = () => {
    setIsAddingRoute(false);
    setEditingRouteId(null);
    setNewRouteName('');
    setNewRouteStops('');
    setNewRouteStatus('active');
  };

  const handleToggleRouteStatus = (routeId: string, currentStatus: boolean | undefined) => {
    updateBusRoute(routeId, { isActive: !currentStatus });
  };

  const handleAddNews = () => {
    if (!newNewsMessage) return;
    
    addNewsUpdate({
      message: newNewsMessage,
      isUrgent: isUrgent
    });
    
    resetNewsForm();
  };

  const resetNewsForm = () => {
    setIsAddingNews(false);
    setNewNewsMessage('');
    setIsUrgent(false);
  };

  const handleDeleteNews = (newsId: string) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      deleteNewsUpdate(newsId);
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'unavailable':
        return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200';
      case 'suspended':
        return 'bg-red-100 text-red-800 hover:bg-red-200';
      default:
        return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    }
  };

  const getVisitData = () => {
    switch (timeFilter) {
      case 'daily':
        return dailyVisits;
      case 'weekly':
        return weeklyVisits;
      case 'monthly':
        return monthlyVisits;
      default:
        return dailyVisits;
    }
  };

  const getTimeLabels = () => {
    switch (timeFilter) {
      case 'daily':
        return Array.from({ length: 24 }, (_, i) => `${i}:00`);
      case 'weekly':
        return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      case 'monthly':
        return Array.from({ length: 30 }, (_, i) => `${i + 1}`);
      default:
        return [];
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <div className="glass-container p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Admin Dashboard</h2>
          <button
            onClick={onLogout}
            className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
        
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('routes')}
            className={`flex items-center gap-2 px-4 py-2 font-medium text-sm -mb-px ${
              activeTab === 'routes'
                ? 'text-bus-primary border-b-2 border-bus-primary'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <BusFront className="h-4 w-4" />
            Bus Routes
          </button>
          <button
            onClick={() => setActiveTab('news')}
            className={`flex items-center gap-2 px-4 py-2 font-medium text-sm -mb-px ${
              activeTab === 'news'
                ? 'text-bus-primary border-b-2 border-bus-primary'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Info className="h-4 w-4" />
            News & Announcements
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-4 py-2 font-medium text-sm -mb-px ${
              activeTab === 'stats'
                ? 'text-bus-primary border-b-2 border-bus-primary'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            Statistics
          </button>
        </div>
        
        {activeTab === 'routes' && (
          <div className="space-y-6">
            {isAddingRoute ? (
              <div className="bg-white rounded-lg p-4 border border-gray-200 animate-fade-in">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    {editingRouteId ? 'Edit Route' : 'Add New Route'}
                  </h3>
                  <button
                    onClick={resetRouteForm}
                    className="p-1 rounded-full hover:bg-gray-100"
                  >
                    <X className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label htmlFor="routeName" className="block text-sm font-medium text-gray-700 mb-1">
                      Route Name
                    </label>
                    <input
                      id="routeName"
                      type="text"
                      value={newRouteName}
                      onChange={(e) => setNewRouteName(e.target.value)}
                      className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary"
                      placeholder="e.g. FR-15"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="routeStatus" className="block text-sm font-medium text-gray-700 mb-1">
                      Route Status
                    </label>
                    <select
                      id="routeStatus"
                      value={newRouteStatus}
                      onChange={(e) => setNewRouteStatus(e.target.value as 'active' | 'unavailable' | 'suspended')}
                      className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary"
                    >
                      <option value="active">Active</option>
                      <option value="unavailable">Temporarily Unavailable</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="routeStops" className="block text-sm font-medium text-gray-700 mb-1">
                      Stops (one per line)
                    </label>
                    <textarea
                      id="routeStops"
                      value={newRouteStops}
                      onChange={(e) => setNewRouteStops(e.target.value)}
                      rows={8}
                      className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary"
                      placeholder="Enter stops, one per line"
                    ></textarea>
                  </div>
                  
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={resetRouteForm}
                      className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={editingRouteId ? handleUpdateRoute : handleAddRoute}
                      className="flex items-center gap-2 px-4 py-2 rounded-md bg-bus-primary text-white hover:bg-bus-accent"
                    >
                      <Save className="h-4 w-4" />
                      {editingRouteId ? 'Update' : 'Save'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex justify-end">
                <button
                  onClick={() => setIsAddingRoute(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-md bg-bus-primary text-white hover:bg-bus-accent"
                >
                  <PlusCircle className="h-4 w-4" />
                  Add Route
                </button>
              </div>
            )}
            
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Route
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stops
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {busRoutes.map((route) => (
                      <tr key={route.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <BusFront className="h-5 w-5 text-bus-primary mr-2" />
                            <div className="text-sm font-medium text-gray-900">
                              {route.name}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-500">
                            {route.stops.length} stops
                            <span className="text-xs text-gray-400 block mt-1 truncate max-w-xs">
                              {route.stops[0]} → {route.stops[route.stops.length - 1]}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => handleToggleRouteStatus(route.id, route.isActive)}
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                              route.isActive
                                ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                : 'bg-red-100 text-red-800 hover:bg-red-200'
                            }`}
                          >
                            {route.isActive ? (
                              <>
                                <Check className="h-3 w-3 mr-1" />
                                Active
                              </>
                            ) : (
                              <>
                                <X className="h-3 w-3 mr-1" />
                                Inactive
                              </>
                            )}
                          </button>
                          
                          {route.status && (
                            <span className={`ml-2 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(route.status)}`}>
                              {route.status === 'active' ? 'Active' : 
                               route.status === 'unavailable' ? 'Unavailable' : 'Suspended'}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleEditRoute(route.id)}
                            className="text-bus-primary hover:text-bus-accent mr-3"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteRoute(route.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    
                    {busRoutes.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                          No routes found. Add your first route!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'news' && (
          <div className="space-y-6">
            {isAddingNews ? (
              <div className="bg-white rounded-lg p-4 border border-gray-200 animate-fade-in">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Add Announcement</h3>
                  <button
                    onClick={resetNewsForm}
                    className="p-1 rounded-full hover:bg-gray-100"
                  >
                    <X className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label htmlFor="newsMessage" className="block text-sm font-medium text-gray-700 mb-1">
                      Announcement Message
                    </label>
                    <textarea
                      id="newsMessage"
                      value={newNewsMessage}
                      onChange={(e) => setNewNewsMessage(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary"
                      placeholder="Enter announcement message"
                    ></textarea>
                  </div>
                  
                  <div className="flex items-center">
                    <input
                      id="isUrgent"
                      type="checkbox"
                      checked={isUrgent}
                      onChange={(e) => setIsUrgent(e.target.checked)}
                      className="h-4 w-4 text-bus-primary focus:ring-bus-primary border-gray-300 rounded"
                    />
                    <label htmlFor="isUrgent" className="ml-2 block text-sm text-gray-700">
                      Mark as urgent
                    </label>
                  </div>
                  
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={resetNewsForm}
                      className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAddNews}
                      className="flex items-center gap-2 px-4 py-2 rounded-md bg-bus-primary text-white hover:bg-bus-accent"
                    >
                      <Save className="h-4 w-4" />
                      Publish
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex justify-end">
                <button
                  onClick={() => setIsAddingNews(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-md bg-bus-primary text-white hover:bg-bus-accent"
                >
                  <PlusCircle className="h-4 w-4" />
                  Add Announcement
                </button>
              </div>
            )}
            
            <div className="space-y-3">
              {newsUpdates.map((update) => (
                <div
                  key={update.id}
                  className={`p-4 rounded-lg border flex items-start gap-3 ${
                    update.isUrgent 
                      ? 'bg-red-50 border-red-100' 
                      : 'bg-white border-gray-200'
                  }`}
                >
                  {update.isUrgent ? (
                    <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                  ) : (
                    <Info className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <p className={`text-sm ${update.isUrgent ? 'text-red-800' : 'text-gray-800'}`}>
                      {update.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDate(update.timestamp)}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteNews(update.id)}
                    className="p-1 rounded-full hover:bg-gray-200 text-gray-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              
              {newsUpdates.length === 0 && (
                <div className="text-center py-8 text-gray-500 bg-white rounded-lg border border-gray-200">
                  No announcements found. Add your first announcement!
                </div>
              )}
            </div>
          </div>
        )}
        
        {activeTab === 'stats' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Total App Visits</p>
                    <h3 className="text-3xl font-bold text-gray-900">{totalVisits.toLocaleString()}</h3>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-full">
                    <Users className="h-6 w-6 text-bus-primary" />
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-sm text-gray-600">
                    <span className="text-green-500 font-medium">↑ 12.5%</span> from last month
                  </p>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Live Visitors</p>
                    <h3 className="text-3xl font-bold text-gray-900">{liveVisitors}</h3>
                    <Badge variant="success" className="mt-2">Active Now</Badge>
                  </div>
                  <div className="p-3 bg-green-50 rounded-full">
                    <Users className="h-6 w-6 text-green-500" />
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-500 rounded-full animate-pulse" 
                      style={{ width: `${Math.min(100, (liveVisitors / 100) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900">Visitor Traffic</h3>
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-400 mr-1" />
                  <select
                    value={timeFilter}
                    onChange={(e) => setTimeFilter(e.target.value as TimeFilterType)}
                    className="text-sm border border-gray-200 rounded-md px-2 py-1 bg-white"
                  >
                    <option value="daily">Today</option>
                    <option value="weekly">This Week</option>
                    <option value="monthly">This Month</option>
                  </select>
                </div>
              </div>
              
              <div className="h-64">
                <div className="h-full flex items-end">
                  {getVisitData().map((value, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div 
                        className="w-full max-w-[20px] bg-bus-primary rounded-t-sm transition-all duration-500"
                        style={{ 
                          height: `${(value / Math.max(...getVisitData())) * 100}%`,
                          opacity: 0.6 + (index / getVisitData().length) * 0.4
                        }}
                      ></div>
                      <span className="text-xs text-gray-500 mt-2 rotate-90 sm:rotate-0">{getTimeLabels()[index]}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-sm text-gray-500">Avg. Visit Duration</p>
                  <p className="text-lg font-semibold text-gray-900 mt-1">4m 38s</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">Peak Time</p>
                  <p className="text-lg font-semibold text-gray-900 mt-1">
                    {timeFilter === 'daily' ? '2:00 PM' : 
                     timeFilter === 'weekly' ? 'Thursday' : 'Week 2'}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">Bounce Rate</p>
                  <p className="text-lg font-semibold text-gray-900 mt-1">24.8%</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Popular Routes</h3>
              
              <div className="space-y-4">
                {busRoutes.slice(0, 5).map((route, index) => (
                  <div key={route.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 flex items-center justify-center bg-bus-light rounded-full text-bus-primary font-semibold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{route.name}</p>
                        <p className="text-sm text-gray-500">
                          {route.stops[0]} → {route.stops[route.stops.length - 1]}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-900 font-medium">{Math.floor(1000 / (index + 1)).toLocaleString()}</p>
                      <p className="text-sm text-gray-500">searches</p>
                    </div>
                  </div>
                ))}
                
                {busRoutes.length === 0 && (
                  <div className="text-center py-6 text-gray-500">
                    No routes found.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
