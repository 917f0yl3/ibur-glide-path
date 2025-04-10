
import React, { useEffect, useState } from 'react';
import { Badge } from './ui/badge';
import { AlertCircle, List, Bus, Truck, Activity } from 'lucide-react';
import { Button } from './ui/button';
import { useBus } from '../context/BusContext';

// Add custom styles to the head for the ticker animation
const addStyleToHead = () => {
  const styleId = 'custom-ticker-style';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.innerHTML = `
      @keyframes tickerSlide {
        0% {
          transform: translateX(100%);
        }
        100% {
          transform: translateX(-100%);
        }
      }
      .ticker-animation {
        animation: tickerSlide 40s linear infinite;
      }
    `;
    document.head.appendChild(style);
  }
};

const LiveUpdates = () => {
  const [activeTab, setActiveTab] = useState<'live'>('live');
  const { newsUpdates } = useBus();
  
  useEffect(() => {
    // Add the custom styles to the head when component mounts
    addStyleToHead();
  }, []);

  // Default news if no updates from admin
  const defaultNews = [
    { id: '1', type: 'alert', content: 'Route 35 delayed due to heavy rain', timestamp: new Date() },
    { id: '2', type: 'info', content: 'New express route launching next week', timestamp: new Date() },
    { id: '3', type: 'success', content: 'Airport shuttle frequency increased', timestamp: new Date() },
    { id: '4', type: 'warning', content: 'Route 12 diversion due to roadwork', timestamp: new Date() },
  ];

  // Combine admin news with default news if needed
  const displayNews = newsUpdates.length > 0 
    ? newsUpdates.map(update => ({
        id: update.id,
        type: update.isUrgent ? 'alert' : 'info',
        content: update.message,
        timestamp: update.timestamp
      }))
    : defaultNews;

  return (
    <div className="space-y-6">
      {/* Live Updates Ticker */}
      <div className="relative overflow-hidden bg-gray-100 rounded-md shadow-sm">
        <div className="py-2 pl-3 pr-48 ticker-animation whitespace-nowrap">
          {displayNews.map((item) => (
            <Badge
              key={item.id}
              variant="secondary"
              className="mr-4 inline-flex items-center"
            >
              {item.type === 'alert' && <AlertCircle className="mr-2 h-4 w-4" />}
              {item.type === 'info' && <List className="mr-2 h-4 w-4" />}
              {item.type === 'success' && <Bus className="mr-2 h-4 w-4" />}
              {item.type === 'warning' && <Truck className="mr-2 h-4 w-4" />}
              {item.content}
            </Badge>
          ))}
        </div>
        <div className="absolute top-0 right-0 h-full px-4 flex items-center bg-gradient-to-l from-gray-100">
          <Activity className="h-5 w-5 text-gray-500 animate-pulse" />
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          <Button
            variant="ghost"
            onClick={() => setActiveTab('live')}
            className="flex items-center gap-2 border-b-2 py-2 px-1 text-sm font-medium transition-colors hover:text-bus-dark border-bus-primary text-bus-dark"
          >
            <List className="h-4 w-4" />
            Live Updates
          </Button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        <div className="space-y-4">
          <div className="rounded-md bg-white p-4 shadow-sm">
            <h3 className="mb-3 text-lg font-medium text-gray-800">
              Real-Time Information
            </h3>
            <p className="text-sm text-gray-600">
              Stay informed with the latest updates on bus routes, schedules, and
              potential disruptions.
            </p>
            <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
              <li>
                <strong>Route Changes:</strong> Immediate notifications about route
                alterations.
              </li>
              <li>
                <strong>Schedule Updates:</strong> Real-time adjustments to bus
                timetables.
              </li>
              <li>
                <strong>Disruptions:</strong> Instant alerts for delays or
                cancellations.
              </li>
            </ul>
          </div>

          {newsUpdates.length > 0 && (
            <div className="rounded-md bg-white p-4 shadow-sm">
              <h3 className="mb-3 text-lg font-medium text-gray-800">
                Latest Announcements
              </h3>
              <div className="space-y-3">
                {newsUpdates.slice(0, 5).map((update) => (
                  <div 
                    key={update.id}
                    className={`p-3 rounded-md ${update.isUrgent ? 'bg-red-50' : 'bg-gray-50'}`}
                  >
                    <div className="flex items-start gap-2">
                      {update.isUrgent ? (
                        <AlertCircle className="h-4 w-4 text-red-500 mt-0.5" />
                      ) : (
                        <List className="h-4 w-4 text-gray-500 mt-0.5" />
                      )}
                      <div>
                        <p className={`text-sm ${update.isUrgent ? 'text-red-800' : 'text-gray-800'}`}>
                          {update.message}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(update.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-md bg-white p-4 shadow-sm">
            <h3 className="mb-3 text-lg font-medium text-gray-800">
              Service Announcements
            </h3>
            <p className="text-sm text-gray-600">
              Important service-related announcements that may affect your commute.
            </p>
            <ul className="mt-3 list-disc pl-5 text-sm text-gray-700">
              <li>
                <strong>New Routes:</strong> Information about the launch of new bus
                routes.
              </li>
              <li>
                <strong>Service Improvements:</strong> Updates on enhancements to
                existing services.
              </li>
              <li>
                <strong>Policy Changes:</strong> Notifications about changes in
                transportation policies.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveUpdates;
