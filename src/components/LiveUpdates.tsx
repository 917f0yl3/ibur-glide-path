import React, { useEffect, useState } from 'react';
import { Badge } from './ui/badge';
import { Search, List, Map, Bus, AlertCircle, Truck, User, Activity } from 'lucide-react';
import { Button } from './ui/button';
import VisitorStats from './VisitorStats';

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
        animation: tickerSlide 25s linear infinite;
      }
    `;
    document.head.appendChild(style);
  }
};

const LiveUpdates = () => {
  const [activeTab, setActiveTab] = useState<'live' | 'stats'>('live');
  const [news, setNews] = useState([
    { id: 1, type: 'alert', content: 'Route 35 delayed due to heavy rain' },
    { id: 2, type: 'info', content: 'New express route launching next week' },
    { id: 3, type: 'success', content: 'Airport shuttle frequency increased' },
    { id: 4, type: 'warning', content: 'Route 12 diversion due to roadwork' },
    { id: 5, type: 'alert', content: 'Route 27 canceled for today due to staff shortage' },
    { id: 6, type: 'info', content: 'Download our new app for instant updates' },
  ]);
  
  useEffect(() => {
    // Add the custom styles to the head when component mounts
    addStyleToHead();
  }, []);

  return (
    <div className="space-y-6">
      {/* Live Updates Ticker */}
      <div className="relative overflow-hidden bg-gray-100 rounded-md shadow-sm">
        <div className="py-2 pl-3 pr-48 ticker-animation whitespace-nowrap">
          {news.map((item) => (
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
            className={`flex items-center gap-2 border-b-2 py-2 px-1 text-sm font-medium transition-colors hover:text-bus-dark ${
              activeTab === 'live'
                ? 'border-bus-primary text-bus-dark'
                : 'border-transparent text-gray-500 hover:border-gray-300'
            }`}
          >
            <List className="h-4 w-4" />
            Live Updates
          </Button>
          <Button
            variant="ghost"
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 border-b-2 py-2 px-1 text-sm font-medium transition-colors hover:text-bus-dark ${
              activeTab === 'stats'
                ? 'border-bus-primary text-bus-dark'
                : 'border-transparent text-gray-500 hover:border-gray-300'
            }`}
          >
            <Activity className="h-4 w-4" />
            Visitor Stats
          </Button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        {activeTab === 'live' && (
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
        )}

        {activeTab === 'stats' && (
          <div className="animate-fade-in">
            <VisitorStats />
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveUpdates;
