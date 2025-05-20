import React, { useState, useEffect } from 'react';
import { 
  BusFront, PlusCircle, Info, Save, Trash2, AlertCircle, Edit,
  Check, X, ArrowLeft, LogOut, Activity, Users, ArrowUp, ArrowDown, Move
} from 'lucide-react';
import { useBus } from '../context/BusContext';
import VisitorStats from './VisitorStats';
import { useToast } from './ui/use-toast';
import type { BusRoute, RouteCategory } from '../context/BusContext';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

interface AdminDashboardProps {
  onLogout: () => void;
}

type TabType = 'routes' | 'news' | 'stats';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const { toast } = useToast();
  const { 
    busRoutes, 
    newsUpdates, 
    addBusRoute, 
    updateBusRoute, 
    deleteBusRoute,
    addNewsUpdate,
    deleteNewsUpdate,
    reorderRoutes
  } = useBus();
  
  const [activeTab, setActiveTab] = useState<TabType>('routes');
  const [currentCategory, setCurrentCategory] = useState<RouteCategory | 'all'>('all');
  
  // Route management state
  const [isAddingRoute, setIsAddingRoute] = useState(false);
  const [editingRouteId, setEditingRouteId] = useState<string | null>(null);
  const [newRouteName, setNewRouteName] = useState('');
  const [newRouteStops, setNewRouteStops] = useState('');
  const [newRouteStatus, setNewRouteStatus] = useState<'active' | 'trial' | 'unavailable' | 'suspended' | 'terminated' | 'upcoming'>('active');
  const [newRouteCategory, setNewRouteCategory] = useState<RouteCategory>('FR Line');
  
  // News management state
  const [isAddingNews, setIsAddingNews] = useState(false);
  const [newNewsMessage, setNewNewsMessage] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  
  // Keep track of dashboard data changes
  const [dataVersion, setDataVersion] = useState(0);

  // Route ordering state
  const [isReorderingRoutes, setIsReorderingRoutes] = useState(false);
  
  // Filter routes by category
  const filteredRoutes = currentCategory === 'all' 
    ? busRoutes
    : busRoutes.filter(route => route.category === currentCategory);

  // Get sorted routes
  const sortedRoutes = [...filteredRoutes].sort((a, b) => (a.order || 999) - (b.order || 999));
  
  // Poll for data updates
  useEffect(() => {
    // Update data every 10 seconds to ensure real-time changes
    const intervalId = setInterval(() => {
      setDataVersion(prev => prev + 1);
    }, 10000);
    
    return () => clearInterval(intervalId);
  }, []);

  const handleAddRoute = () => {
    if (!newRouteName || !newRouteStops) {
      toast({
        title: "Validation Error",
        description: "Route name and stops are required",
        variant: "destructive"
      });
      return;
    }
    
    const stops = newRouteStops.split('\n').map(stop => stop.trim()).filter(Boolean);
    
    try {
      addBusRoute({
        name: newRouteName,
        stops: stops,
        isActive: true,
        status: newRouteStatus,
        category: newRouteCategory,
        type: newRouteCategory === 'FR Line' ? 'FR' : 
              newRouteCategory === 'Red Line' ? 'BRT' :
              newRouteCategory === 'Green Line' ? 'BRT' :
              newRouteCategory === 'Orange Line' ? 'BRT' :
              newRouteCategory === 'Shuttle Services' ? 'Shuttle' : 'Others',
        color: newRouteCategory === 'FR Line' ? '#0ea5e9' : 
               newRouteCategory === 'Red Line' ? '#ea384c' :
               newRouteCategory === 'Green Line' ? '#22c55e' :
               newRouteCategory === 'Orange Line' ? '#F97316' :
               newRouteCategory === 'Shuttle Services' ? '#F2E2D0' : '#6b7280'
      });
      
      toast({
        title: "Route Added",
        description: `Route ${newRouteName} has been added successfully`,
        variant: "default"
      });
      
      resetRouteForm();
      
      // Increment data version to trigger refresh
      setDataVersion(prev => prev + 1);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add route. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleUpdateRoute = () => {
    if (!editingRouteId || !newRouteName || !newRouteStops) {
      toast({
        title: "Validation Error",
        description: "Route name and stops are required",
        variant: "destructive"
      });
      return;
    }
    
    const stops = newRouteStops.split('\n').map(stop => stop.trim()).filter(Boolean);
    
    try {
      updateBusRoute(editingRouteId, {
        name: newRouteName,
        stops: stops,
        status: newRouteStatus,
        category: newRouteCategory
      });
      
      toast({
        title: "Route Updated",
        description: `Route ${newRouteName} has been updated successfully`,
        variant: "default"
      });
      
      resetRouteForm();
      
      // Increment data version to trigger refresh
      setDataVersion(prev => prev + 1);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update route. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleDeleteRoute = (routeId: string) => {
    if (window.confirm('Are you sure you want to delete this route?')) {
      try {
        deleteBusRoute(routeId);
        
        toast({
          title: "Route Deleted",
          description: "The route has been deleted successfully",
          variant: "default"
        });
        
        // Increment data version to trigger refresh
        setDataVersion(prev => prev + 1);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete route. Please try again.",
          variant: "destructive"
        });
      }
    }
  };

  const handleEditRoute = (routeId: string) => {
    const route = busRoutes.find(r => r.id === routeId);
    if (route) {
      setEditingRouteId(routeId);
      setNewRouteName(route.name);
      setNewRouteStops(route.stops.join('\n'));
      setNewRouteStatus(route.status || 'active');
      setNewRouteCategory(route.category || 'FR Line');
      setIsAddingRoute(true);
    }
  };

  const resetRouteForm = () => {
    setIsAddingRoute(false);
    setEditingRouteId(null);
    setNewRouteName('');
    setNewRouteStops('');
    setNewRouteStatus('active');
    setNewRouteCategory('FR Line');
  };

  const handleToggleRouteStatus = (routeId: string, currentStatus: boolean | undefined) => {
    try {
      updateBusRoute(routeId, { isActive: !currentStatus });
      
      toast({
        title: "Status Updated",
        description: `Route status changed to ${!currentStatus ? 'active' : 'inactive'}`,
        variant: "default"
      });
      
      // Increment data version to trigger refresh
      setDataVersion(prev => prev + 1);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update route status. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleAddNews = () => {
    if (!newNewsMessage) {
      toast({
        title: "Validation Error",
        description: "Announcement message is required",
        variant: "destructive"
      });
      return;
    }
    
    try {
      addNewsUpdate({
        message: newNewsMessage,
        isUrgent: isUrgent
      });
      
      toast({
        title: "Announcement Added",
        description: "The announcement has been published successfully",
        variant: "default"
      });
      
      resetNewsForm();
      
      // Increment data version to trigger refresh
      setDataVersion(prev => prev + 1);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to publish announcement. Please try again.",
        variant: "destructive"
      });
    }
  };

  const resetNewsForm = () => {
    setIsAddingNews(false);
    setNewNewsMessage('');
    setIsUrgent(false);
  };

  const handleDeleteNews = (newsId: string) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      try {
        deleteNewsUpdate(newsId);
        
        toast({
          title: "Announcement Deleted",
          description: "The announcement has been deleted successfully",
          variant: "default"
        });
        
        // Increment data version to trigger refresh
        setDataVersion(prev => prev + 1);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete announcement. Please try again.",
          variant: "destructive"
        });
      }
    }
  };

  // Handle drag and drop reordering
  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(sortedRoutes);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const routeIds = items.map(item => item.id);
    reorderRoutes(routeIds);
    
    toast({
      title: "Routes Reordered",
      description: "Route order has been updated successfully",
      variant: "default"
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadgeClass = (status: string = 'active') => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'trial':
        return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
      case 'unavailable':
        return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200';
      case 'suspended':
        return 'bg-red-100 text-red-800 hover:bg-red-200';
      case 'terminated':
        return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
      case 'upcoming':
        return 'bg-purple-100 text-purple-800 hover:bg-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    }
  };

  // Force refresh when changing tabs
  useEffect(() => {
    setDataVersion(prev => prev + 1);
  }, [activeTab]);

  // Available route categories
  const routeCategories: RouteCategory[] = [
    'Red Line', 
    'Green Line', 
    'Orange Line', 
    'FR Line', 
    'Shuttle Services', 
    'Others'
  ];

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
        
        <div className="flex border-b border-gray-200 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-4 py-2 font-medium text-sm -mb-px whitespace-nowrap ${
              activeTab === 'stats'
                ? 'text-bus-primary border-b-2 border-bus-primary'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Activity className="h-4 w-4" />
            Visitor Statistics
          </button>
          <button
            onClick={() => setActiveTab('routes')}
            className={`flex items-center gap-2 px-4 py-2 font-medium text-sm -mb-px whitespace-nowrap ${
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
            className={`flex items-center gap-2 px-4 py-2 font-medium text-sm -mb-px whitespace-nowrap ${
              activeTab === 'news'
                ? 'text-bus-primary border-b-2 border-bus-primary'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Info className="h-4 w-4" />
            News & Announcements
          </button>
        </div>
        
        {activeTab === 'stats' && (
          <VisitorStats key={`stats-${dataVersion}`} />
        )}
        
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
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="routeStatus" className="block text-sm font-medium text-gray-700 mb-1">
                        Route Status
                      </label>
                      <select
                        id="routeStatus"
                        value={newRouteStatus}
                        onChange={(e) => setNewRouteStatus(e.target.value as any)}
                        className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary"
                      >
                        <option value="active">Active</option>
                        <option value="trial">Trial</option>
                        <option value="unavailable">Temporarily Unavailable</option>
                        <option value="suspended">Suspended</option>
                        <option value="terminated">Terminated</option>
                        <option value="upcoming">Upcoming</option>
                      </select>
                    </div>
                    
                    <div>
                      <label htmlFor="routeCategory" className="block text-sm font-medium text-gray-700 mb-1">
                        Route Category
                      </label>
                      <select
                        id="routeCategory"
                        value={newRouteCategory}
                        onChange={(e) => setNewRouteCategory(e.target.value as RouteCategory)}
                        className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary"
                      >
                        {routeCategories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>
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
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div className="space-x-2">
                  <button
                    onClick={() => setIsAddingRoute(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-md bg-bus-primary text-white hover:bg-bus-accent"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Add Route
                  </button>
                  
                  <button
                    onClick={() => setIsReorderingRoutes(!isReorderingRoutes)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md ${
                      isReorderingRoutes 
                        ? 'bg-amber-500 text-white hover:bg-amber-600' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Move className="h-4 w-4" />
                    {isReorderingRoutes ? 'Done Reordering' : 'Reorder Routes'}
                  </button>
                </div>
                
                <div>
                  <select
                    value={currentCategory}
                    onChange={(e) => setCurrentCategory(e.target.value as RouteCategory | 'all')}
                    className="px-3 py-2 rounded-md border border-gray-300 text-sm"
                  >
                    <option value="all">All Categories</option>
                    {routeCategories.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
            
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                {isReorderingRoutes ? (
                  <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId="routes">
                      {(provided) => (
                        <table className="min-w-full divide-y divide-gray-200" {...provided.droppableProps} ref={provided.innerRef}>
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Order
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Route
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Category
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {sortedRoutes.map((route, index) => (
                              <Draggable key={route.id} draggableId={route.id} index={index}>
                                {(provided) => (
                                  <tr 
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    className="hover:bg-gray-50 cursor-move"
                                  >
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="flex items-center justify-center">
                                        <span className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full text-gray-700">
                                          {(route.order || 0)}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <div className="flex items-center">
                                        <BusFront className="h-5 w-5 text-bus-primary mr-2" />
                                        <div className="text-sm font-medium text-gray-900">
                                          {route.name}
                                        </div>
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                      {route.category || 'Uncategorized'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(route.status)}`}>
                                        {route.status === 'active' ? 'Active' : 
                                         route.status === 'trial' ? 'Trial' : 
                                         route.status === 'unavailable' ? 'Unavailable' : 
                                         route.status === 'suspended' ? 'Suspended' :
                                         route.status === 'terminated' ? 'Terminated' :
                                         route.status === 'upcoming' ? 'Upcoming' : 'Unknown'}
                                      </span>
                                    </td>
                                  </tr>
                                )}
                              </Draggable>
                            ))}
                            {provided.placeholder}
                          </tbody>
                        </table>
                      )}
                    </Droppable>
                  </DragDropContext>
                ) : (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Route
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Category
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
                      {sortedRoutes.map((route) => (
                        <tr key={route.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <BusFront className="h-5 w-5 text-bus-primary mr-2" />
                              <div className="text-sm font-medium text-gray-900">
                                {route.name}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {route.category || 'Uncategorized'}
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-500">
                              {route.stops.length} stops
                              <span className="text-xs text-gray-400 block mt-1 truncate max-w-xs">
                                {route.stops.length > 0 ? `${route.stops[0]} → ${route.stops[route.stops.length - 1]}` : 'No stops'}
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
                                 route.status === 'trial' ? 'Trial' : 
                                 route.status === 'unavailable' ? 'Unavailable' : 
                                 route.status === 'suspended' ? 'Suspended' :
                                 route.status === 'terminated' ? 'Terminated' :
                                 route.status === 'upcoming' ? 'Upcoming' : 'Unknown'}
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
                      
                      {sortedRoutes.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                            {currentCategory === 'all' 
                              ? 'No routes found. Add your first route!' 
                              : `No routes found in ${currentCategory} category.`
                            }
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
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
      </div>
    </div>
  );
};

export default AdminDashboard;
