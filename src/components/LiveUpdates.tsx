
import React from 'react';
import { AlertCircle, BusFront, Clock, Info } from 'lucide-react';
import { useBus } from '../context/BusContext';

const LiveUpdates: React.FC = () => {
  const { busRoutes, newsUpdates } = useBus();
  
  const activeRoutes = busRoutes.filter(route => route.isActive);
  const inactiveRoutes = busRoutes.filter(route => !route.isActive);
  
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <div className="search-container">
        <h2 className="text-2xl font-semibold text-bus-dark mb-6 text-center">
          Live Updates
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white bg-opacity-40 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-bus-primary rounded-lg">
                <BusFront className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">Bus Status</h3>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Active Routes:</span>
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  {activeRoutes.length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Inactive Routes:</span>
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                  {inactiveRoutes.length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Routes:</span>
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                  {busRoutes.length}
                </span>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Active Routes</h4>
              <div className="flex flex-wrap gap-2">
                {activeRoutes.slice(0, 10).map(route => (
                  <span key={route.id} className="px-2 py-1 rounded-md text-xs font-medium bg-white text-bus-primary border border-bus-light">
                    {route.name}
                  </span>
                ))}
                {activeRoutes.length > 10 && (
                  <span className="px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700">
                    +{activeRoutes.length - 10} more
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="bg-white bg-opacity-40 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-bus-primary rounded-lg">
                <Info className="h-5 w-5 text-white" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">News & Announcements</h3>
            </div>
            
            {newsUpdates.length > 0 ? (
              <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                {newsUpdates.map(update => (
                  <div 
                    key={update.id} 
                    className={`p-3 rounded-lg border flex items-start gap-3 ${
                      update.isUrgent 
                        ? 'bg-red-50 border-red-100' 
                        : 'bg-white border-gray-100'
                    }`}
                  >
                    {update.isUrgent ? (
                      <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                    ) : (
                      <Clock className="h-5 w-5 text-gray-400 flex-shrink-0" />
                    )}
                    <div>
                      <p className={`text-sm ${update.isUrgent ? 'text-red-800' : 'text-gray-800'}`}>
                        {update.message}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(update.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No announcements at this time
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-6 bg-bus-light bg-opacity-40 rounded-xl p-4 overflow-hidden">
          <div className="flex gap-4 animate-[marquee_20s_linear_infinite]">
            {newsUpdates.map(update => (
              <div key={update.id} className="flex items-center gap-2 whitespace-nowrap">
                {update.isUrgent ? (
                  <AlertCircle className="h-4 w-4 text-red-500" />
                ) : (
                  <Info className="h-4 w-4 text-bus-primary" />
                )}
                <span className={`text-sm ${update.isUrgent ? 'font-medium text-red-700' : 'text-gray-700'}`}>
                  {update.message}
                </span>
                <span className="mx-4">•</span>
              </div>
            ))}
            {/* Repeat news items to ensure continuous flow */}
            {newsUpdates.map(update => (
              <div key={`${update.id}-dup`} className="flex items-center gap-2 whitespace-nowrap">
                {update.isUrgent ? (
                  <AlertCircle className="h-4 w-4 text-red-500" />
                ) : (
                  <Info className="h-4 w-4 text-bus-primary" />
                )}
                <span className={`text-sm ${update.isUrgent ? 'font-medium text-red-700' : 'text-gray-700'}`}>
                  {update.message}
                </span>
                <span className="mx-4">•</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveUpdates;
