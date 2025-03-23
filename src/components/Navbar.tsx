
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bus, Search, Map, LayoutDashboard, User, Menu, X, Sparkles } from 'lucide-react';
import { useBus } from '../context/BusContext';
import { useIsMobile } from '../hooks/use-mobile';
import { useTheme } from '../hooks/use-theme';

const Navbar: React.FC = () => {
  const location = useLocation();
  const { newsUpdates } = useBus();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hasUrgentNews, setHasUrgentNews] = useState(false);
  const isMobile = useIsMobile();
  const { isVersion2, toggleVersion } = useTheme();

  useEffect(() => {
    setHasUrgentNews(newsUpdates.some(update => update.isUrgent));
  }, [newsUpdates]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const navItems = [
    { 
      name: 'Home', 
      path: '/', 
      icon: <Bus className="h-5 w-5" />
    },
    { 
      name: 'Route Search', 
      path: '/route-search', 
      icon: <Search className="h-5 w-5" />
    },
    { 
      name: 'Bus Routes', 
      path: '/single-bus', 
      icon: <Map className="h-5 w-5" />
    },
    { 
      name: 'Dashboard', 
      path: '/dashboard', 
      icon: <LayoutDashboard className="h-5 w-5" />
    },
    { 
      name: 'Admin', 
      path: '/admin', 
      icon: <User className="h-5 w-5" />
    }
  ];

  if (isMobile) return null;

  return (
    <div className="relative z-10">
      {/* Main Navigation */}
      <header className="fixed top-4 left-0 right-0 z-40 flex justify-center">
        <div className="px-4 sm:px-6 lg:px-8 w-full max-w-6xl mx-auto">
          <div className={`${isVersion2 ? 'glass-modern' : 'bg-white bg-opacity-85 backdrop-blur-lg'} rounded-full shadow-lg hover:shadow-xl transition-all duration-300`}>
            <div className="flex h-16 items-center justify-between px-6">
              {/* Logo inside navbar */}
              <div className="flex items-center">
                <Link to="/" className="flex items-center">
                  <div className={`${isVersion2 ? 'bg-gradient-to-r from-bus-primary to-bus-accent' : 'bg-bus-primary'} rounded-full p-2 transition-all duration-300`}>
                    <Bus className="h-6 w-6 text-white" />
                  </div>
                  <span className={`font-bold text-lg ${isVersion2 ? 'text-gradient-primary' : 'text-bus-dark'} ml-2`}>BusConnect</span>
                </Link>
              </div>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center space-x-4">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                      isActive(item.path)
                        ? isVersion2 
                          ? 'bg-gradient-to-r from-bus-light/50 to-bus-light/30 text-bus-dark backdrop-blur-sm' 
                          : 'bg-bus-light text-bus-dark'
                        : isVersion2
                          ? 'text-gray-700 hover:bg-white/30 hover:backdrop-blur-sm'
                          : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {item.icon}
                    <span className="ml-2">{item.name}</span>
                    {item.name === 'Dashboard' && hasUrgentNews && (
                      <span className="ml-2 flex h-2 w-2 rounded-full bg-red-500"></span>
                    )}
                  </Link>
                ))}
                
                {/* 2.0 Version Toggle Button */}
                <button
                  onClick={toggleVersion}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-300 ${
                    isVersion2
                      ? 'bg-gradient-to-r from-bus-primary to-bus-accent text-white'
                      : 'border border-bus-light text-bus-primary hover:bg-bus-light/20'
                  }`}
                >
                  <Sparkles className={`h-4 w-4 ${isVersion2 ? 'animate-pulse' : ''}`} />
                  <span className="ml-2">2.0 Version</span>
                </button>
              </nav>

              {/* Mobile menu button */}
              <div className="md:hidden">
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className={`inline-flex items-center justify-center rounded-md p-2 ${
                    isVersion2 
                      ? 'text-bus-dark hover:bg-white/30 hover:backdrop-blur-sm' 
                      : 'text-gray-700 hover:bg-gray-100'
                  } focus:outline-none`}
                >
                  {isMenuOpen ? (
                    <X className="h-6 w-6" />
                  ) : (
                    <Menu className="h-6 w-6" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isMenuOpen && (
          <div className={`md:hidden ${isVersion2 ? 'glass-modern' : 'glass-card'} mx-4 mt-1 animate-scale-in`}>
            <div className="space-y-1 px-2 pb-3 pt-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                    isActive(item.path)
                      ? isVersion2 
                        ? 'bg-gradient-to-r from-bus-light/50 to-bus-light/30 text-bus-dark backdrop-blur-sm' 
                        : 'bg-bus-light text-bus-dark'
                      : isVersion2
                        ? 'text-gray-700 hover:bg-white/30 hover:backdrop-blur-sm'
                        : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {item.icon}
                  <span className="ml-2">{item.name}</span>
                  {item.name === 'Dashboard' && hasUrgentNews && (
                    <span className="ml-2 flex h-2 w-2 rounded-full bg-red-500"></span>
                  )}
                </Link>
              ))}
              
              {/* 2.0 Version Toggle Button - Mobile */}
              <button
                onClick={toggleVersion}
                className={`flex w-full items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-300 ${
                  isVersion2
                    ? 'bg-gradient-to-r from-bus-primary to-bus-accent text-white'
                    : 'border border-bus-light text-bus-primary hover:bg-bus-light/20'
                }`}
              >
                <Sparkles className={`h-4 w-4 ${isVersion2 ? 'animate-pulse' : ''}`} />
                <span className="ml-2">2.0 Version</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};

export default Navbar;
