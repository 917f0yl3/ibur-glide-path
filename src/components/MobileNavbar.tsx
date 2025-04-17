
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useIsMobile } from '../hooks/use-mobile';
import { Home, Search, Map, Bell, Bus, Sparkles } from 'lucide-react';
import { useTheme } from '../hooks/use-theme';
import { useLanguage } from '../context/LanguageContext';
import LanguageToggle from './LanguageToggle';

const MobileNavbar = () => {
  const location = useLocation();
  const isMobile = useIsMobile();
  const { isVersion2, toggleVersion } = useTheme();
  const { t } = useLanguage();

  if (!isMobile) return null;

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
      name: t('search'), 
      path: '/route-search', 
      icon: <Search className="h-5 w-5" />
    },
    { 
      name: t('find'), 
      path: '/single-bus', 
      icon: <Map className="h-5 w-5" />
    },
    { 
      name: t('updates'), 
      path: '/feedback', 
      icon: <Bell className="h-5 w-5" />
    }
  ];

  return (
    <div className={`fixed bottom-6 left-0 right-0 md:hidden z-50 flex justify-center transition-all duration-500 ${isVersion2 ? 'mb-2' : ''}`}>
      <div className={`${
        isVersion2 
          ? 'glass-modern bg-gradient-to-r from-black/40 to-black/60 border-white/10' 
          : 'bg-white border-gray-100'
        } px-5 py-3 rounded-2xl shadow-xl flex items-center justify-between w-[80%] max-w-sm border`}>
        
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10 flex gap-2">
          <button 
            onClick={toggleVersion} 
            className={`${
              isVersion2 
                ? 'bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light animate-pulse shadow-xl' 
                : 'bg-bus-primary'
            } rounded-full p-2 shadow-lg transition-all duration-500`}
          >
            {isVersion2 ? (
              <Sparkles className="h-5 w-5 text-white" />
            ) : (
              <Bus className="h-5 w-5 text-white" />
            )}
          </button>
          
          <div className={`${
            isVersion2 
              ? 'bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light shadow-xl' 
              : 'bg-gray-800'
          } rounded-full shadow-lg transition-all duration-500`}>
            <LanguageToggle variant="minimal" />
          </div>
        </div>
        
        <div className="flex w-full justify-between items-center mt-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center relative ${isVersion2 ? 'group' : ''}`}
            >
              <div 
                className={`
                  w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300
                  ${isActive(item.path) 
                    ? isVersion2
                      ? 'bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light text-white shadow-lg' 
                      : 'bg-bus-primary text-white shadow-md'
                    : isVersion2
                      ? 'text-white/70 hover:text-white hover:bg-white/10'
                      : 'text-gray-500 hover:text-bus-primary'}
                `}
              >
                {item.icon}
              </div>
              {isVersion2 && (
                <span className={`absolute -bottom-4 text-[10px] font-medium transition-all duration-300 opacity-0 group-hover:opacity-100 text-white/80`}>
                  {item.name}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MobileNavbar;
