
import React, { useState, useEffect } from 'react';
import { useTheme } from '@/hooks/use-theme';
import { ChevronDown, ChevronUp, Code, Copy, Eye, Edit, Save, X, Undo, Plus, Minus, Trash2, Settings, Type, Image, Layout, Palette, Box } from 'lucide-react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import CustomColorPicker from './CustomColorPicker';
import { toast } from './ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useBus } from '../context/BusContext';

interface PagePreviewProps {
  pageName: string;
}

interface ElementMetadata {
  id: string;
  type: string;
  name: string;
  content?: string;
  className?: string;
  style?: React.CSSProperties;
  attributes?: Record<string, string>;
  children?: ElementMetadata[];
  animation?: string;
}

const PagePreview: React.FC<PagePreviewProps> = ({ pageName }) => {
  const { isVersion2 } = useTheme();
  const { busRoutes } = useBus();
  const [loading, setLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(true);
  const [showCode, setShowCode] = useState(false);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [cssProperties, setCssProperties] = useState<Record<string, string>>({});
  const [customCSS, setCustomCSS] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('structure');
  const [availableAnimations] = useState([
    { name: 'None', value: '' },
    { name: 'Fade In', value: 'animate-fade-in' },
    { name: 'Fade In Slow', value: 'animate-fade-in-slow' },
    { name: 'Scale In', value: 'animate-scale-in' },
    { name: 'Bounce Gentle', value: 'animate-bounce-gentle' },
    { name: 'Pulse Gentle', value: 'animate-pulse-gentle' },
    { name: 'Float', value: 'animate-float' },
    { name: 'Spin Slow', value: 'animate-spin-slow' },
    { name: 'Bus Wiggle', value: 'animate-bus-wiggle' },
  ]);
  
  // Define real page structures based on the pageName
  const [pageStructures, setPageStructures] = useState<Record<string, ElementMetadata[]>>({
    'Home': [
      {
        id: 'hero-section',
        type: 'section',
        name: 'Hero Section',
        className: 'container mx-auto text-center py-16',
        children: [
          {
            id: 'hero-title',
            type: 'h1',
            name: 'Hero Title',
            content: 'Welcome to BusConnect',
            className: 'text-4xl font-bold mb-4 text-bus-dark',
            animation: 'animate-fade-in'
          },
          {
            id: 'hero-subtitle',
            type: 'p',
            name: 'Hero Subtitle',
            content: 'Your real-time bus tracking solution',
            className: 'text-xl text-gray-600 mb-8',
            animation: 'animate-fade-in-slow'
          },
          {
            id: 'cta-button',
            type: 'button',
            name: 'CTA Button',
            content: 'Get Started',
            className: 'bg-bus-primary text-white px-6 py-3 rounded-lg hover:bg-bus-accent transition-colors',
            animation: 'animate-scale-in'
          }
        ]
      },
      {
        id: 'features-section',
        type: 'section',
        name: 'Features Section',
        className: 'container mx-auto py-16 px-4',
        children: [
          {
            id: 'features-title',
            type: 'h2',
            name: 'Features Title',
            content: 'Key Features',
            className: 'text-3xl font-bold text-center mb-12 text-bus-dark',
          },
          {
            id: 'features-grid',
            type: 'div',
            name: 'Features Grid',
            className: 'grid grid-cols-1 md:grid-cols-3 gap-8',
            children: [
              {
                id: 'feature-1',
                type: 'div',
                name: 'Feature 1',
                className: 'bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow',
                animation: 'animate-fade-in',
                children: [
                  {
                    id: 'feature-1-title',
                    type: 'h3',
                    name: 'Feature 1 Title',
                    content: 'Real-time Tracking',
                    className: 'text-xl font-semibold mb-3 text-bus-primary',
                  },
                  {
                    id: 'feature-1-desc',
                    type: 'p',
                    name: 'Feature 1 Description',
                    content: 'Track your bus in real-time with accurate GPS positioning.',
                    className: 'text-gray-600',
                  }
                ]
              },
              {
                id: 'feature-2',
                type: 'div',
                name: 'Feature 2',
                className: 'bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow',
                animation: 'animate-fade-in',
                children: [
                  {
                    id: 'feature-2-title',
                    type: 'h3',
                    name: 'Feature 2 Title',
                    content: 'Route Optimization',
                    className: 'text-xl font-semibold mb-3 text-bus-primary',
                  },
                  {
                    id: 'feature-2-desc',
                    type: 'p',
                    name: 'Feature 2 Description',
                    content: 'Find the most efficient routes to your destination.',
                    className: 'text-gray-600',
                  }
                ]
              },
              {
                id: 'feature-3',
                type: 'div',
                name: 'Feature 3',
                className: 'bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow',
                animation: 'animate-fade-in',
                children: [
                  {
                    id: 'feature-3-title',
                    type: 'h3',
                    name: 'Feature 3 Title',
                    content: 'Notifications',
                    className: 'text-xl font-semibold mb-3 text-bus-primary',
                  },
                  {
                    id: 'feature-3-desc',
                    type: 'p',
                    name: 'Feature 3 Description',
                    content: 'Get timely alerts about delays, changes, and arrivals.',
                    className: 'text-gray-600',
                  }
                ]
              }
            ]
          }
        ]
      }
    ],
    'Routes': [
      {
        id: 'route-search-container',
        type: 'div',
        name: 'Route Search Container',
        className: 'container mx-auto px-4 py-12',
        children: [
          {
            id: 'route-search-title',
            type: 'h1',
            name: 'Route Search Title',
            content: 'Find Your Route',
            className: 'text-3xl font-bold text-center mb-8 text-bus-dark',
            animation: 'animate-fade-in'
          },
          {
            id: 'route-search-form',
            type: 'div',
            name: 'Route Search Form',
            className: 'max-w-2xl mx-auto bg-white rounded-xl shadow-md p-6 mb-8',
            animation: 'animate-scale-in',
            children: [
              {
                id: 'from-input-group',
                type: 'div',
                name: 'From Input Group',
                className: 'mb-4',
                children: [
                  {
                    id: 'from-label',
                    type: 'label',
                    name: 'From Label',
                    content: 'From',
                    className: 'block text-sm font-medium text-gray-700 mb-1',
                  },
                  {
                    id: 'from-input',
                    type: 'input',
                    name: 'From Input',
                    className: 'w-full px-4 py-2 border rounded-md focus:ring-bus-primary focus:border-bus-primary',
                    attributes: { placeholder: 'Enter starting point' }
                  }
                ]
              },
              {
                id: 'to-input-group',
                type: 'div',
                name: 'To Input Group',
                className: 'mb-6',
                children: [
                  {
                    id: 'to-label',
                    type: 'label',
                    name: 'To Label',
                    content: 'To',
                    className: 'block text-sm font-medium text-gray-700 mb-1',
                  },
                  {
                    id: 'to-input',
                    type: 'input',
                    name: 'To Input',
                    className: 'w-full px-4 py-2 border rounded-md focus:ring-bus-primary focus:border-bus-primary',
                    attributes: { placeholder: 'Enter destination' }
                  }
                ]
              },
              {
                id: 'search-button',
                type: 'button',
                name: 'Search Button',
                content: 'Find Routes',
                className: 'w-full bg-bus-primary text-white py-2 px-4 rounded-md hover:bg-bus-accent transition-colors',
              }
            ]
          },
          {
            id: 'popular-routes',
            type: 'div',
            name: 'Popular Routes',
            className: 'max-w-4xl mx-auto',
            children: [
              {
                id: 'popular-routes-title',
                type: 'h2',
                name: 'Popular Routes Title',
                content: 'Popular Routes',
                className: 'text-2xl font-semibold mb-4 text-bus-dark',
              },
              {
                id: 'routes-grid',
                type: 'div',
                name: 'Routes Grid',
                className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4',
                children: [
                  {
                    id: 'route-card-1',
                    type: 'div',
                    name: 'Route Card 1',
                    className: 'bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow',
                    animation: 'animate-fade-in',
                    children: [
                      {
                        id: 'route-card-1-title',
                        type: 'h3',
                        name: 'Route Card 1 Title',
                        content: 'Downtown to Airport',
                        className: 'font-medium text-bus-primary',
                      },
                      {
                        id: 'route-card-1-info',
                        type: 'p',
                        name: 'Route Card 1 Info',
                        content: '5 stops • 25 min',
                        className: 'text-sm text-gray-600',
                      }
                    ]
                  },
                  {
                    id: 'route-card-2',
                    type: 'div',
                    name: 'Route Card 2',
                    className: 'bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow',
                    animation: 'animate-fade-in',
                    children: [
                      {
                        id: 'route-card-2-title',
                        type: 'h3',
                        name: 'Route Card 2 Title',
                        content: 'Central Station to Mall',
                        className: 'font-medium text-bus-primary',
                      },
                      {
                        id: 'route-card-2-info',
                        type: 'p',
                        name: 'Route Card 2 Info',
                        content: '8 stops • 35 min',
                        className: 'text-sm text-gray-600',
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ],
    'Single Bus': [
      {
        id: 'bus-container',
        type: 'div',
        name: 'Bus Container',
        className: 'container mx-auto px-4 py-12',
        children: [
          {
            id: 'bus-title',
            type: 'h1',
            name: 'Bus Title',
            content: 'Bus Details',
            className: 'text-3xl font-bold text-center mb-8 text-bus-dark',
            animation: 'animate-fade-in'
          },
          {
            id: 'bus-detail-container',
            type: 'div',
            name: 'Bus Detail Container',
            className: 'max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-6',
            animation: 'animate-scale-in',
            children: [
              {
                id: 'bus-header',
                type: 'div',
                name: 'Bus Header',
                className: 'flex items-center justify-between mb-6 pb-4 border-b',
                children: [
                  {
                    id: 'bus-name',
                    type: 'h2',
                    name: 'Bus Name',
                    content: 'Route FR-15',
                    className: 'text-2xl font-bold text-bus-primary',
                  },
                  {
                    id: 'bus-status',
                    type: 'span',
                    name: 'Bus Status',
                    content: 'Active',
                    className: 'px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium',
                  }
                ]
              },
              {
                id: 'stops-list-title',
                type: 'h3',
                name: 'Stops List Title',
                content: 'Stops',
                className: 'text-xl font-semibold mb-4 text-bus-dark',
              },
              {
                id: 'stops-list',
                type: 'div',
                name: 'Stops List',
                className: 'space-y-3 pl-4',
                children: busRoutes.length > 0 ? busRoutes[0].stops.map((stop, index) => ({
                  id: `stop-${index}`,
                  type: 'div',
                  name: `Stop ${index + 1}`,
                  className: 'flex items-center',
                  children: [
                    {
                      id: `stop-marker-${index}`,
                      type: 'div',
                      name: `Stop Marker ${index + 1}`,
                      className: 'h-3 w-3 bg-bus-primary rounded-full mr-3',
                    },
                    {
                      id: `stop-name-${index}`,
                      type: 'span',
                      name: `Stop Name ${index + 1}`,
                      content: stop,
                      className: 'text-gray-700',
                    }
                  ]
                })) : [
                  {
                    id: 'stop-1',
                    type: 'div',
                    name: 'Stop 1',
                    className: 'flex items-center',
                    children: [
                      {
                        id: 'stop-marker-1',
                        type: 'div',
                        name: 'Stop Marker 1',
                        className: 'h-3 w-3 bg-bus-primary rounded-full mr-3',
                      },
                      {
                        id: 'stop-name-1',
                        type: 'span',
                        name: 'Stop Name 1',
                        content: 'Downtown Station',
                        className: 'text-gray-700',
                      }
                    ]
                  },
                  {
                    id: 'stop-2',
                    type: 'div',
                    name: 'Stop 2',
                    className: 'flex items-center',
                    children: [
                      {
                        id: 'stop-marker-2',
                        type: 'div',
                        name: 'Stop Marker 2',
                        className: 'h-3 w-3 bg-bus-primary rounded-full mr-3',
                      },
                      {
                        id: 'stop-name-2',
                        type: 'span',
                        name: 'Stop Name 2',
                        content: 'Central Market',
                        className: 'text-gray-700',
                      }
                    ]
                  },
                  {
                    id: 'stop-3',
                    type: 'div',
                    name: 'Stop 3',
                    className: 'flex items-center',
                    children: [
                      {
                        id: 'stop-marker-3',
                        type: 'div',
                        name: 'Stop Marker 3',
                        className: 'h-3 w-3 bg-bus-primary rounded-full mr-3',
                      },
                      {
                        id: 'stop-name-3',
                        type: 'span',
                        name: 'Stop Name 3',
                        content: 'City Mall',
                        className: 'text-gray-700',
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ],
    'Dashboard': [
      {
        id: 'dashboard-container',
        type: 'div',
        name: 'Dashboard Container',
        className: 'container mx-auto px-4 py-12',
        children: [
          {
            id: 'dashboard-header',
            type: 'div',
            name: 'Dashboard Header',
            className: 'flex flex-col md:flex-row justify-between items-start md:items-center mb-8',
            children: [
              {
                id: 'dashboard-title',
                type: 'h1',
                name: 'Dashboard Title',
                content: 'Your Dashboard',
                className: 'text-3xl font-bold text-bus-dark',
                animation: 'animate-fade-in'
              },
              {
                id: 'dashboard-actions',
                type: 'div',
                name: 'Dashboard Actions',
                className: 'flex space-x-3 mt-4 md:mt-0',
                animation: 'animate-fade-in',
                children: [
                  {
                    id: 'dashboard-btn-1',
                    type: 'button',
                    name: 'Dashboard Button 1',
                    content: 'Refresh',
                    className: 'px-4 py-2 bg-gray-100 rounded-md text-gray-800 hover:bg-gray-200 transition-colors',
                  },
                  {
                    id: 'dashboard-btn-2',
                    type: 'button',
                    name: 'Dashboard Button 2',
                    content: 'Settings',
                    className: 'px-4 py-2 bg-bus-primary text-white rounded-md hover:bg-bus-accent transition-colors',
                  }
                ]
              }
            ]
          },
          {
            id: 'dashboard-grid',
            type: 'div',
            name: 'Dashboard Grid',
            className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6',
            children: [
              {
                id: 'favorite-routes',
                type: 'div',
                name: 'Favorite Routes',
                className: 'bg-white rounded-lg shadow-md p-6',
                animation: 'animate-fade-in',
                children: [
                  {
                    id: 'favorite-routes-title',
                    type: 'h2',
                    name: 'Favorite Routes Title',
                    content: 'Favorite Routes',
                    className: 'text-xl font-semibold mb-4 text-bus-dark',
                  },
                  {
                    id: 'favorite-routes-list',
                    type: 'div',
                    name: 'Favorite Routes List',
                    className: 'space-y-3',
                    children: [
                      {
                        id: 'favorite-route-1',
                        type: 'div',
                        name: 'Favorite Route 1',
                        className: 'p-3 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors',
                        children: [
                          {
                            id: 'favorite-route-1-name',
                            type: 'div',
                            name: 'Favorite Route 1 Name',
                            content: 'Home to Work',
                            className: 'font-medium text-bus-primary',
                          },
                          {
                            id: 'favorite-route-1-details',
                            type: 'div',
                            name: 'Favorite Route 1 Details',
                            content: 'Bus FR-12 • 7 stops',
                            className: 'text-sm text-gray-600',
                          }
                        ]
                      },
                      {
                        id: 'favorite-route-2',
                        type: 'div',
                        name: 'Favorite Route 2',
                        className: 'p-3 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors',
                        children: [
                          {
                            id: 'favorite-route-2-name',
                            type: 'div',
                            name: 'Favorite Route 2 Name',
                            content: 'Downtown to Mall',
                            className: 'font-medium text-bus-primary',
                          },
                          {
                            id: 'favorite-route-2-details',
                            type: 'div',
                            name: 'Favorite Route 2 Details',
                            content: 'Bus FR-15 • 5 stops',
                            className: 'text-sm text-gray-600',
                          }
                        ]
                      }
                    ]
                  }
                ]
              },
              {
                id: 'recent-searches',
                type: 'div',
                name: 'Recent Searches',
                className: 'bg-white rounded-lg shadow-md p-6',
                animation: 'animate-fade-in',
                children: [
                  {
                    id: 'recent-searches-title',
                    type: 'h2',
                    name: 'Recent Searches Title',
                    content: 'Recent Searches',
                    className: 'text-xl font-semibold mb-4 text-bus-dark',
                  },
                  {
                    id: 'recent-searches-list',
                    type: 'div',
                    name: 'Recent Searches List',
                    className: 'space-y-3',
                    children: [
                      {
                        id: 'recent-search-1',
                        type: 'div',
                        name: 'Recent Search 1',
                        className: 'p-3 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors',
                        children: [
                          {
                            id: 'recent-search-1-route',
                            type: 'div',
                            name: 'Recent Search 1 Route',
                            content: 'Central Mall to Park',
                            className: 'font-medium text-gray-800',
                          },
                          {
                            id: 'recent-search-1-time',
                            type: 'div',
                            name: 'Recent Search 1 Time',
                            content: '2 hours ago',
                            className: 'text-xs text-gray-500',
                          }
                        ]
                      },
                      {
                        id: 'recent-search-2',
                        type: 'div',
                        name: 'Recent Search 2',
                        className: 'p-3 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors',
                        children: [
                          {
                            id: 'recent-search-2-route',
                            type: 'div',
                            name: 'Recent Search 2 Route',
                            content: 'Airport to Hotel',
                            className: 'font-medium text-gray-800',
                          },
                          {
                            id: 'recent-search-2-time',
                            type: 'div',
                            name: 'Recent Search 2 Time',
                            content: 'Yesterday',
                            className: 'text-xs text-gray-500',
                          }
                        ]
                      }
                    ]
                  }
                ]
              },
              {
                id: 'announcements',
                type: 'div',
                name: 'Announcements',
                className: 'bg-white rounded-lg shadow-md p-6',
                animation: 'animate-fade-in',
                children: [
                  {
                    id: 'announcements-title',
                    type: 'h2',
                    name: 'Announcements Title',
                    content: 'Announcements',
                    className: 'text-xl font-semibold mb-4 text-bus-dark',
                  },
                  {
                    id: 'announcements-list',
                    type: 'div',
                    name: 'Announcements List',
                    className: 'space-y-3',
                    children: [
                      {
                        id: 'announcement-1',
                        type: 'div',
                        name: 'Announcement 1',
                        className: 'p-3 bg-yellow-50 rounded-md border-l-4 border-yellow-400',
                        children: [
                          {
                            id: 'announcement-1-content',
                            type: 'p',
                            name: 'Announcement 1 Content',
                            content: 'Route FR-12 will have a detour today due to road construction.',
                            className: 'text-sm text-yellow-800',
                          }
                        ]
                      },
                      {
                        id: 'announcement-2',
                        type: 'div',
                        name: 'Announcement 2',
                        className: 'p-3 bg-blue-50 rounded-md border-l-4 border-blue-400',
                        children: [
                          {
                            id: 'announcement-2-content',
                            type: 'p',
                            name: 'Announcement 2 Content',
                            content: 'New bus route FR-18 added. Now connecting Downtown to University Campus.',
                            className: 'text-sm text-blue-800',
                          }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ],
    'Feedback': [
      {
        id: 'feedback-container',
        type: 'div',
        name: 'Feedback Container',
        className: 'container mx-auto px-4 py-12',
        children: [
          {
            id: 'feedback-title',
            type: 'h1',
            name: 'Feedback Title',
            content: 'We Value Your Feedback',
            className: 'text-3xl font-bold text-center mb-6 text-bus-dark',
            animation: 'animate-fade-in'
          },
          {
            id: 'feedback-subtitle',
            type: 'p',
            name: 'Feedback Subtitle',
            content: 'Help us improve your bus travel experience',
            className: 'text-xl text-center mb-12 text-gray-600',
            animation: 'animate-fade-in-slow'
          },
          {
            id: 'feedback-form',
            type: 'div',
            name: 'Feedback Form',
            className: 'max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-8',
            animation: 'animate-scale-in',
            children: [
              {
                id: 'name-field',
                type: 'div',
                name: 'Name Field',
                className: 'mb-6',
                children: [
                  {
                    id: 'name-label',
                    type: 'label',
                    name: 'Name Label',
                    content: 'Your Name',
                    className: 'block text-sm font-medium text-gray-700 mb-1',
                  },
                  {
                    id: 'name-input',
                    type: 'input',
                    name: 'Name Input',
                    className: 'w-full px-4 py-2 border rounded-md focus:ring-bus-primary focus:border-bus-primary',
                    attributes: { placeholder: 'Enter your name' }
                  }
                ]
              },
              {
                id: 'email-field',
                type: 'div',
                name: 'Email Field',
                className: 'mb-6',
                children: [
                  {
                    id: 'email-label',
                    type: 'label',
                    name: 'Email Label',
                    content: 'Email Address',
                    className: 'block text-sm font-medium text-gray-700 mb-1',
                  },
                  {
                    id: 'email-input',
                    type: 'input',
                    name: 'Email Input',
                    className: 'w-full px-4 py-2 border rounded-md focus:ring-bus-primary focus:border-bus-primary',
                    attributes: { placeholder: 'Enter your email' }
                  }
                ]
              },
              {
                id: 'feedback-type-field',
                type: 'div',
                name: 'Feedback Type Field',
                className: 'mb-6',
                children: [
                  {
                    id: 'feedback-type-label',
                    type: 'label',
                    name: 'Feedback Type Label',
                    content: 'Feedback Type',
                    className: 'block text-sm font-medium text-gray-700 mb-1',
                  },
                  {
                    id: 'feedback-type-select',
                    type: 'select',
                    name: 'Feedback Type Select',
                    className: 'w-full px-4 py-2 border rounded-md focus:ring-bus-primary focus:border-bus-primary',
                    children: [
                      {
                        id: 'feedback-option-1',
                        type: 'option',
                        name: 'Feedback Option 1',
                        content: 'General Feedback',
                        attributes: { value: 'general' }
                      },
                      {
                        id: 'feedback-option-2',
                        type: 'option',
                        name: 'Feedback Option 2',
                        content: 'Bug Report',
                        attributes: { value: 'bug' }
                      },
                      {
                        id: 'feedback-option-3',
                        type: 'option',
                        name: 'Feedback Option 3',
                        content: 'Feature Request',
                        attributes: { value: 'feature' }
                      },
                      {
                        id: 'feedback-option-4',
                        type: 'option',
                        name: 'Feedback Option 4',
                        content: 'Complaint',
                        attributes: { value: 'complaint' }
                      }
                    ]
                  }
                ]
              },
              {
                id: 'message-field',
                type: 'div',
                name: 'Message Field',
                className: 'mb-6',
                children: [
                  {
                    id: 'message-label',
                    type: 'label',
                    name: 'Message Label',
                    content: 'Your Feedback',
                    className: 'block text-sm font-medium text-gray-700 mb-1',
                  },
                  {
                    id: 'message-textarea',
                    type: 'textarea',
                    name: 'Message Textarea',
                    className: 'w-full px-4 py-2 border rounded-md focus:ring-bus-primary focus:border-bus-primary',
                    attributes: { placeholder: 'Share your thoughts or experience', rows: '6' }
                  }
                ]
              },
              {
                id: 'submit-button',
                type: 'button',
                name: 'Submit Button',
                content: 'Submit Feedback',
                className: 'w-full bg-bus-primary text-white py-3 px-4 rounded-md hover:bg-bus-accent transition-colors font-medium',
              }
            ]
          }
        ]
      }
    ]
  });

  const [pageStructure, setPageStructure] = useState<ElementMetadata[]>([]);

  useEffect(() => {
    // Simulate loading page structure for the selected page
    setLoading(true);
    
    setTimeout(() => {
      const formattedPageName = pageName.replace(' ', '');
      const pageData = pageStructures[pageName] || [];
      setPageStructure(pageData);
      setLoading(false);
    }, 800);
  }, [pageName, pageStructures]);

  const handleElementClick = (elementId: string) => {
    setSelectedElement(elementId === selectedElement ? null : elementId);
    
    // Find the element in the page structure
    const findElement = (elements: ElementMetadata[]): ElementMetadata | null => {
      for (const element of elements) {
        if (element.id === elementId) {
          return element;
        }
        if (element.children) {
          const found = findElement(element.children);
          if (found) return found;
        }
      }
      return null;
    };
    
    const element = findElement(pageStructure);
    if (element) {
      // Extract CSS properties from className and style
      const styleProps: Record<string, string> = {};
      if (element.style) {
        Object.entries(element.style).forEach(([key, value]) => {
          styleProps[key] = value.toString();
        });
      }
      setCssProperties(styleProps);
    }
  };

  const updateElementInStructure = (
    elementId: string,
    updates: Partial<ElementMetadata>,
    elements: ElementMetadata[]
  ): ElementMetadata[] => {
    return elements.map(el => {
      if (el.id === elementId) {
        return { ...el, ...updates };
      }
      if (el.children) {
        return { 
          ...el, 
          children: updateElementInStructure(elementId, updates, el.children)
        };
      }
      return el;
    });
  };

  const renderElementEditor = () => {
    if (!selectedElement) return null;
    
    // Find the element in the page structure
    const findElement = (elements: ElementMetadata[]): ElementMetadata | null => {
      for (const element of elements) {
        if (element.id === selectedElement) {
          return element;
        }
        if (element.children) {
          const found = findElement(element.children);
          if (found) return found;
        }
      }
      return null;
    };
    
    const element = findElement(pageStructure);
    if (!element) return null;
    
    return (
      <div className="mt-4 p-4 border rounded-lg bg-white shadow-sm animate-fade-in">
        <Tabs 
          defaultValue="basic" 
          className="w-full" 
          onValueChange={(value) => setActiveTab(value)}
          value={activeTab}
        >
          <TabsList className="grid grid-cols-3 mb-4">
            <TabsTrigger value="basic" className="flex items-center gap-1">
              <Settings className="h-4 w-4" />
              <span>Basic</span>
            </TabsTrigger>
            <TabsTrigger value="style" className="flex items-center gap-1">
              <Palette className="h-4 w-4" />
              <span>Styling</span>
            </TabsTrigger>
            <TabsTrigger value="animation" className="flex items-center gap-1">
              <Box className="h-4 w-4" />
              <span>Animation</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="basic" className="space-y-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-medium">{element.name} Properties</h3>
              <button 
                onClick={() => setSelectedElement(null)}
                className="p-1 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Element Type</label>
                <Input value={element.type} disabled className="bg-gray-50" />
              </div>
              
              <div>
                <label className="block text-sm text-gray-700 mb-1">Element Name</label>
                <Input 
                  value={element.name} 
                  onChange={(e) => {
                    const updatedStructure = updateElementInStructure(
                      selectedElement,
                      { name: e.target.value },
                      pageStructure
                    );
                    setPageStructure(updatedStructure);
                  }} 
                />
              </div>
              
              {(element.type === 'h1' || element.type === 'h2' || element.type === 'h3' || 
                element.type === 'p' || element.type === 'span' || element.type === 'button' ||
                element.type === 'a' || element.type === 'label') && (
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Content</label>
                  <Input 
                    value={element.content || ''} 
                    onChange={(e) => {
                      const updatedStructure = updateElementInStructure(
                        selectedElement,
                        { content: e.target.value },
                        pageStructure
                      );
                      setPageStructure(updatedStructure);
                    }} 
                  />
                </div>
              )}
              
              {element.attributes && Object.keys(element.attributes).length > 0 && (
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Attributes</label>
                  {Object.entries(element.attributes).map(([key, value]) => (
                    <div key={key} className="flex items-center space-x-2 mb-2">
                      <Input value={key} disabled className="w-1/3 bg-gray-50" />
                      <Input 
                        value={value} 
                        onChange={(e) => {
                          const updatedAttributes = { ...element.attributes, [key]: e.target.value };
                          const updatedStructure = updateElementInStructure(
                            selectedElement,
                            { attributes: updatedAttributes },
                            pageStructure
                          );
                          setPageStructure(updatedStructure);
                        }} 
                        className="w-2/3" 
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="style" className="space-y-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">CSS Classes</label>
              <Input 
                value={element.className || ''} 
                onChange={(e) => {
                  const updatedStructure = updateElementInStructure(
                    selectedElement,
                    { className: e.target.value },
                    pageStructure
                  );
                  setPageStructure(updatedStructure);
                }} 
              />
              <p className="mt-1 text-xs text-gray-500">
                Separate multiple classes with spaces
              </p>
            </div>
            
            {(element.type === 'div' || element.type === 'section' || element.type === 'main' || 
              element.type === 'header' || element.type === 'footer') && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-sm text-gray-700">Background Color</label>
                  {element.style?.backgroundColor && (
                    <button
                      onClick={() => {
                        const newStyle = { ...element.style };
                        delete newStyle.backgroundColor;
                        const updatedStructure = updateElementInStructure(
                          selectedElement,
                          { style: Object.keys(newStyle).length > 0 ? newStyle : undefined },
                          pageStructure
                        );
                        setPageStructure(updatedStructure);
                      }}
                      className="text-xs text-red-500"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <div className="color-picker-container">
                  <CustomColorPicker
                    color={element.style?.backgroundColor as string || '#ffffff'}
                    onChange={(color) => {
                      const newStyle = { ...element.style, backgroundColor: color };
                      const updatedStructure = updateElementInStructure(
                        selectedElement,
                        { style: newStyle },
                        pageStructure
                      );
                      setPageStructure(updatedStructure);
                    }}
                  />
                </div>
              </div>
            )}
            
            {(element.type === 'h1' || element.type === 'h2' || element.type === 'h3' || 
              element.type === 'p' || element.type === 'a' || element.type === 'button' || 
              element.type === 'span' || element.type === 'label') && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-sm text-gray-700">Text Color</label>
                  {element.style?.color && (
                    <button
                      onClick={() => {
                        const newStyle = { ...element.style };
                        delete newStyle.color;
                        const updatedStructure = updateElementInStructure(
                          selectedElement,
                          { style: Object.keys(newStyle).length > 0 ? newStyle : undefined },
                          pageStructure
                        );
                        setPageStructure(updatedStructure);
                      }}
                      className="text-xs text-red-500"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <div className="color-picker-container">
                  <CustomColorPicker
                    color={element.style?.color as string || '#000000'}
                    onChange={(color) => {
                      const newStyle = { ...element.style, color };
                      const updatedStructure = updateElementInStructure(
                        selectedElement,
                        { style: newStyle },
                        pageStructure
                      );
                      setPageStructure(updatedStructure);
                    }}
                  />
                </div>
              </div>
            )}
            
            <div>
              <label className="block text-sm text-gray-700 mb-1">Advanced CSS</label>
              <Textarea
                value={customCSS}
                onChange={(e) => setCustomCSS(e.target.value)}
                placeholder=".my-element { property: value; }"
                className="font-mono text-xs"
                rows={4}
              />
              <p className="mt-1 text-xs text-gray-500">
                Add custom CSS rules for this element.
              </p>
            </div>
          </TabsContent>
          
          <TabsContent value="animation" className="space-y-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Animation Type</label>
              <select 
                value={element.animation || ''} 
                onChange={(e) => {
                  const updatedStructure = updateElementInStructure(
                    selectedElement,
                    { animation: e.target.value },
                    pageStructure
                  );
                  setPageStructure(updatedStructure);
                }}
                className="w-full p-2 border rounded-md"
              >
                {availableAnimations.map((animation) => (
                  <option key={animation.value} value={animation.value}>
                    {animation.name}
                  </option>
                ))}
              </select>
            </div>
            
            {element.animation && (
              <div className="p-6 border rounded-md bg-gray-50">
                <p className="text-sm text-gray-700 mb-2">Animation Preview</p>
                <div className={`p-4 bg-white border rounded ${element.animation}`}>
                  <div className="h-8 w-full bg-bus-primary/20 rounded"></div>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
        
        <div className="flex justify-end space-x-2 mt-4">
          <button
            onClick={() => {
              toast({
                title: "Changes applied",
                description: "Your changes have been saved to the element.",
              });
            }}
            className="px-3 py-1.5 text-sm rounded bg-bus-primary text-white hover:bg-bus-accent"
          >
            Apply Changes
          </button>
        </div>
      </div>
    );
  };

  const renderPageStructure = (elements: ElementMetadata[], depth = 0) => {
    return (
      <div className="space-y-1" style={{ marginLeft: `${depth * 12}px` }}>
        {elements.map((element) => (
          <div key={element.id}>
            <div 
              className={`py-1 px-2 rounded cursor-pointer flex items-center justify-between ${
                selectedElement === element.id 
                  ? 'bg-bus-primary/10 border-l-2 border-bus-primary' 
                  : 'hover:bg-gray-100'
              }`}
              onClick={() => handleElementClick(element.id)}
            >
              <div className="flex items-center">
                <span className="text-sm font-medium text-gray-700">
                  {element.name}
                </span>
                <span className="ml-2 text-xs text-gray-500">
                  &lt;{element.type}&gt;
                </span>
                {element.animation && (
                  <span className="ml-2 text-xs text-blue-500">
                    [Animated]
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-1">
                <button className="p-1 text-gray-500 hover:text-gray-700 rounded-full">
                  <Settings className="h-3 w-3" />
                </button>
                {depth === 0 && (
                  <button className="p-1 text-gray-500 hover:text-red-500 rounded-full">
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
            {element.children && element.children.length > 0 && (
              renderPageStructure(element.children, depth + 1)
            )}
          </div>
        ))}
      </div>
    );
  };

  // Create a mock rendered HTML based on the page structure
  const renderPreviewHtml = (elements: ElementMetadata[]) => {
    const renderElement = (element: ElementMetadata) => {
      const style = element.style || {};
      const className = `${element.className || ''} ${element.animation || ''}`.trim();
      
      let content;
      if (element.content) {
        content = element.content;
      } else {
        switch (element.type) {
          case 'h1':
            content = 'Main Heading';
            break;
          case 'h2':
          case 'h3':
            content = 'Heading';
            break;
          case 'p':
            content = 'Paragraph text';
            break;
          case 'button':
            content = 'Button';
            break;
          case 'a':
            content = element.name || 'Link';
            break;
          case 'span':
            content = 'Text';
            break;
          case 'input':
            return (
              <div 
                key={element.id}
                className={`preview-element ${className} ${selectedElement === element.id ? 'outline outline-2 outline-blue-500' : ''}`}
                style={{ ...style, position: 'relative' }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleElementClick(element.id);
                }}
              >
                <input 
                  type="text" 
                  placeholder={element.attributes?.placeholder || ''}
                  className="border rounded p-2 w-full"
                  readOnly
                />
              </div>
            );
          case 'textarea':
            return (
              <div 
                key={element.id}
                className={`preview-element ${className} ${selectedElement === element.id ? 'outline outline-2 outline-blue-500' : ''}`}
                style={{ ...style, position: 'relative' }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleElementClick(element.id);
                }}
              >
                <textarea 
                  placeholder={element.attributes?.placeholder || ''}
                  rows={Number(element.attributes?.rows || 3)}
                  className="border rounded p-2 w-full"
                  readOnly
                />
              </div>
            );
          case 'select':
            return (
              <div 
                key={element.id}
                className={`preview-element ${className} ${selectedElement === element.id ? 'outline outline-2 outline-blue-500' : ''}`}
                style={{ ...style, position: 'relative' }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleElementClick(element.id);
                }}
              >
                <select className="border rounded p-2 w-full">
                  {element.children && element.children.map(renderElement)}
                </select>
              </div>
            );
          case 'option':
            return <option key={element.id} value={element.attributes?.value}>{element.content}</option>;
          default:
            content = null;
        }
      }

      return (
        <div 
          key={element.id}
          className={`preview-element ${className} ${selectedElement === element.id ? 'outline outline-2 outline-blue-500' : ''}`}
          style={{ ...style, position: 'relative' }}
          onClick={(e) => {
            e.stopPropagation();
            handleElementClick(element.id);
          }}
        >
          {content}
          {element.children && element.children.length > 0 && (
            <div className="children-container">
              {element.children.map(renderElement)}
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="preview-container w-full">
        {elements.map(renderElement)}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-gray-400">Loading page editor...</div>
      </div>
    );
  }

  return (
    <div className={`page-editor-container bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden ${isVersion2 ? 'glass-modern' : ''}`}>
      <div className="p-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            Page Editor: {pageName}
          </h2>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setShowPreview(!showPreview)}
              className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md ${
                showPreview 
                  ? 'bg-bus-primary text-white' 
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Eye className="h-4 w-4 mr-1.5" />
              Preview
            </button>
            <button 
              onClick={() => setShowCode(!showCode)}
              className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md ${
                showCode 
                  ? 'bg-gray-800 text-white' 
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Code className="h-4 w-4 mr-1.5" />
              Code
            </button>
            <button 
              onClick={() => {
                toast({
                  title: "Changes saved",
                  description: "Your page edits have been successfully saved.",
                });
              }}
              className="flex items-center px-3 py-1.5 text-sm font-medium rounded-md bg-green-600 text-white hover:bg-green-700"
            >
              <Save className="h-4 w-4 mr-1.5" />
              Save Changes
            </button>
          </div>
        </div>
      </div>
      
      <div className="editor-main-area flex flex-col md:flex-row">
        <div className="element-tree w-full md:w-64 border-r border-gray-200 bg-gray-50 p-4 overflow-y-auto max-h-[600px]">
          <div className="mb-3 flex justify-between items-center">
            <h3 className="text-sm font-semibold text-gray-700">Page Structure</h3>
            <button className="p-1 rounded-full hover:bg-gray-200 text-gray-600">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          
          {renderPageStructure(pageStructure)}
        </div>
        
        <div className="preview-area flex-1 overflow-hidden">
          {showPreview ? (
            <div className="preview-wrapper p-4 overflow-y-auto min-h-[400px] max-h-[600px]">
              {renderPreviewHtml(pageStructure)}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full min-h-[400px]">
              <button
                onClick={() => setShowPreview(true)}
                className="flex flex-col items-center justify-center p-6 text-gray-500 hover:text-gray-700"
              >
                <Eye className="h-10 w-10 mb-2" />
                <span>Click to show preview</span>
              </button>
            </div>
          )}
          
          {showCode && (
            <div className="code-panel border-t border-gray-200 bg-gray-900 text-white p-4 overflow-auto max-h-[300px]">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-medium text-gray-300">HTML Code</h3>
                <button 
                  onClick={() => {
                    toast({
                      title: "Code copied",
                      description: "HTML code has been copied to clipboard.",
                    });
                  }}
                  className="flex items-center text-xs text-gray-400 hover:text-white"
                >
                  <Copy className="h-3 w-3 mr-1" />
                  Copy
                </button>
              </div>
              <pre className="text-xs font-mono">
                <code>
                  {/* Generate HTML code based on page structure */}
                  {`<!DOCTYPE html>
<html>
<head>
  <title>Page Editor - ${pageName}</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <!-- Generated content for ${pageName} page -->
  ${pageStructure.map(element => {
    return `<${element.type} class="${element.className || ''} ${element.animation || ''}">
    ${element.content || `<!-- ${element.name} content -->`}
  </${element.type}>`;
  }).join('\n  ')}
</body>
</html>`}
                </code>
              </pre>
            </div>
          )}
        </div>
        
        <div className="properties-panel w-full md:w-80 border-l border-gray-200 bg-gray-50 p-4 overflow-y-auto max-h-[600px]">
          {selectedElement ? (
            renderElementEditor()
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Edit className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>Select an element to edit its properties</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PagePreview;
