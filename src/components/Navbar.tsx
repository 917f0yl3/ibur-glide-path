
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bus, Search, Map, LayoutDashboard, User, Menu, X, Sparkles, Bell, Home } from 'lucide-react';
import { useBus } from '../context/BusContext';
import { useIsMobile } from '../hooks/use-mobile';
import { useTheme } from '../hooks/use-theme';
import { useLanguage } from '../context/LanguageContext';
import LanguageToggle from './LanguageToggle';

const Navbar: React.FC = () => {
  const location = useLocation();
  const { newsUpdates } = useBus();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hasUrgentNews, setHasUrgentNews] = useState(false);
  const isMobile = useIsMobile();
  const { isVersion2, toggleVersion } = useTheme();
  const { t } = useLanguage();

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
      name: t('home'), 
      path: '/', 
      icon: <Home className="h-5 w-5" />
    },
    { 
      name: t('routeSearch'), 
      path: '/route-search', 
      icon: <Search className="h-5 w-5" />
    },
    { 
      name: t('busRoutes'), 
      path: '/single-bus', 
      icon: <Map className="h-5 w-5" />
    },
    { 
      name: t('dashboard'), 
      path: '/dashboard', 
      icon: <LayoutDashboard className="h-5 w-5" />
    },
    { 
      name: t('admin'), 
      path: '/admin', 
      icon: <User className="h-5 w-5" />
    }
  ];

  if (isMobile) return null;

  // Design based on version
  const brandingClasses = isVersion2 
    ? "rounded-full p-2 bg-gradient-to-br from-bus-primary via-bus-accent to-bus-light shadow-lg animate-pulse-gentle" 
    : "rounded-full p-2 bg-bus-primary";

  return (
    <div className="relative z-10">
      {/* Main Navigation */}
      <header className={`fixed ${isVersion2 ? 'top-8' : 'top-4'} left-0 right-0 z-40 flex justify-center transition-all duration-500`}>
        <div className="px-4 sm:px-6 lg:px-8 w-full max-w-6xl mx-auto">
          <div className={`${
            isVersion2 
              ? 'glass-modern shadow-2xl bg-gradient-to-r from-white/20 to-white/10 border border-white/20 hover:border-white/30 transition-all duration-500' 
              : 'bg-white bg-opacity-85 backdrop-blur-lg shadow-lg hover:shadow-xl transition-all duration-300'
            } rounded-full`}>
            <div className="flex h-16 items-center justify-between px-6">
              {/* Logo inside navbar */}
              <div className="flex items-center">
                <Link to="/" className="flex items-center">
                  <div className={brandingClasses}>
                    <Bus className="h-6 w-6 text-white" />
                  </div>
                  <span className={`font-bold text-lg ${
                    isVersion2 
                      ? 'text-gradient-primary ml-3' 
                      : 'text-bus-dark ml-2'
                    }`}>
                    {t('appTitle')}
                  </span>
                </Link>
              </div>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center space-x-4">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-300 ${
                      isActive(item.path)
                        ? isVersion2 
                          ? 'bg-gradient-to-r from-white/30 to-white/10 text-white backdrop-blur-md shadow-inner' 
                          : 'bg-bus-light text-bus-dark'
                        : isVersion2
                          ? 'text-white/80 hover:bg-white/10 hover:text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {item.icon}
                    <span className="ml-2">{item.name}</span>
                    {item.name === t('dashboard') && hasUrgentNews && (
                      <span className={`ml-2 flex h-2 w-2 rounded-full ${isVersion2 ? 'bg-red-400 animate-pulse' : 'bg-red-500'}`}></span>
                    )}
                  </Link>
                ))}
                
                {/* Language Toggle */}
                <LanguageToggle />
                
                {/* 2.0 Version Toggle Button */}
                <button
                  onClick={toggleVersion}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-500 ${
                    isVersion2
                      ? 'bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light text-white shadow-lg animate-pulse-gentle'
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
                      ? 'text-white/80 hover:bg-white/10 hover:text-white' 
                      : 'text-gray-700 hover:bg-gray-100'
                  } focus:outline-none transition-colors duration-300`}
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
          <div className={`md:hidden ${
            isVersion2 
              ? 'glass-modern bg-gradient-to-br from-white/20 to-white/10 border border-white/20' 
              : 'glass-card'
            } mx-4 mt-2 animate-scale-in shadow-2xl`}>
            <div className="space-y-1 px-2 pb-3 pt-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-300 ${
                    isActive(item.path)
                      ? isVersion2 
                        ? 'bg-gradient-to-r from-white/30 to-white/10 text-white backdrop-blur-md shadow-inner' 
                        : 'bg-bus-light text-bus-dark'
                      : isVersion2
                        ? 'text-white/80 hover:bg-white/10 hover:text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {item.icon}
                  <span className="ml-2">{item.name}</span>
                  {item.name === t('dashboard') && hasUrgentNews && (
                    <span className={`ml-2 flex h-2 w-2 rounded-full ${isVersion2 ? 'bg-red-400 animate-pulse' : 'bg-red-500'}`}></span>
                  )}
                </Link>
              ))}
              
              {/* Language Toggle - Mobile */}
              <LanguageToggle />
              
              {/* 2.0 Version Toggle Button - Mobile */}
              <button
                onClick={toggleVersion}
                className={`flex w-full items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-500 ${
                  isVersion2
                    ? 'bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light text-white shadow-lg animate-pulse-gentle'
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
