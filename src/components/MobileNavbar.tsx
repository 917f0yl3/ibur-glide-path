
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useIsMobile } from '../hooks/use-mobile';
import { Home, Search, Map, Bell, Bus } from 'lucide-react';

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
    <div className="fixed bottom-6 left-0 right-0 md:hidden z-50 flex justify-center">
      <div className="bg-white px-5 py-3 rounded-2xl shadow-xl flex items-center justify-between w-[80%] max-w-sm border border-gray-100">
        <Link to="/" className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <div className="bg-bus-primary rounded-full p-2 shadow-lg">
            <Bus className="h-5 w-5 text-white" />
          </div>
        </Link>
        
        <div className="flex w-full justify-between items-center mt-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="flex flex-col items-center justify-center relative"
            >
              <div 
                className={`
                  w-10 h-10 flex items-center justify-center rounded-full
                  ${isActive(item.path) 
                    ? 'bg-bus-primary text-white shadow-md' 
                    : 'text-gray-500 hover:text-bus-primary'}
                  transition-all duration-300
                `}
              >
                {item.icon}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MobileNavbar;
