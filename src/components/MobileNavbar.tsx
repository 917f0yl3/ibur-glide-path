
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useIsMobile } from '../hooks/use-mobile';
import { Home, Search, Route, Heart, MessageSquare } from 'lucide-react';

const MobileNavbar = () => {
  const location = useLocation();
  const isMobile = useIsMobile();

  if (!isMobile) return null;

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const navItems = [
    { 
      name: 'Home', 
      path: '/', 
      icon: <Home className="h-5 w-5" />
    },
    { 
      name: 'Route Search', 
      path: '/route-search', 
      icon: <Search className="h-5 w-5" />
    },
    { 
      name: 'Bus Routes', 
      path: '/single-bus', 
      icon: <Route className="h-5 w-5" />
    },
    { 
      name: 'Favorites', 
      path: '/dashboard', 
      icon: <Heart className="h-5 w-5" />
    },
    { 
      name: 'Feedback', 
      path: '/feedback', 
      icon: <MessageSquare className="h-5 w-5" />
    }
  ];

  return (
    <div className="fixed bottom-4 left-0 right-0 md:hidden z-50 flex justify-center">
      <div className="bg-white px-4 py-2 rounded-full shadow-lg flex items-center space-x-1 border border-gray-100">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="flex flex-col items-center justify-center px-3 py-1 relative"
          >
            <div 
              className={`
                w-12 h-12 flex items-center justify-center rounded-full 
                ${isActive(item.path) 
                  ? 'bg-bus-light text-bus-primary' 
                  : 'text-gray-500 hover:text-bus-primary'
                }
                transition-all duration-300
              `}
            >
              {item.icon}
              {isActive(item.path) && (
                <div className="absolute -top-1 w-10 h-1 bg-bus-primary rounded-full animate-pulse"></div>
              )}
            </div>
            <span className={`text-xs font-medium mt-1 ${isActive(item.path) ? 'text-bus-primary' : 'text-gray-500'}`}>
              {item.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MobileNavbar;
