
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useIsMobile } from '../hooks/use-mobile';
import { Home, Search, Map, Bell } from 'lucide-react';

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
      name: 'Search', 
      path: '/route-search', 
      icon: <Search className="h-5 w-5" />
    },
    { 
      name: 'Find', 
      path: '/single-bus', 
      icon: <Map className="h-5 w-5" />
    },
    { 
      name: 'Updates', 
      path: '/feedback', 
      icon: <Bell className="h-5 w-5" />
    }
  ];

  return (
    <div className="fixed bottom-8 left-0 right-0 md:hidden z-50 flex justify-center">
      <div className="bg-white px-6 py-2 rounded-full shadow-lg flex items-center justify-between w-[85%] max-w-sm">
        {navItems.map((item, index) => (
          <Link
            key={item.path}
            to={item.path}
            className="flex flex-col items-center justify-center relative"
          >
            {isActive(item.path) && (
              <div className="absolute -top-2 w-10 h-10 bg-bus-primary rounded-full flex items-center justify-center">
                <div className="text-white">
                  {item.icon}
                </div>
                <span className="text-[10px] text-white font-medium absolute -bottom-4">{item.name}</span>
              </div>
            )}
            <div 
              className={`
                w-10 h-10 flex items-center justify-center rounded-full
                ${!isActive(item.path) && 'opacity-70'}
                transition-all duration-300
              `}
            >
              {!isActive(item.path) && (
                <div className="text-bus-primary">
                  {item.icon}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MobileNavbar;
