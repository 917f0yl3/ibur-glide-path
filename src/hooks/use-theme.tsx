
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ThemeContextType {
  isVersion2: boolean;
  toggleVersion: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [isVersion2, setIsVersion2] = useState<boolean>(false);

  const toggleVersion = () => {
    const newValue = !isVersion2;
    setIsVersion2(newValue);
    localStorage.setItem('busconnect-v2', JSON.stringify(newValue));
    
    // Add more comprehensive body class control for v2 styling
    if (newValue) {
      document.body.classList.add('version-2');
      document.documentElement.style.setProperty('--transition-speed', '0.4s');
    } else {
      document.body.classList.remove('version-2');
      document.documentElement.style.setProperty('--transition-speed', '0.2s');
    }
  };

  // Load saved preference on mount
  useEffect(() => {
    const savedPreference = localStorage.getItem('busconnect-v2');
    if (savedPreference) {
      const preferVersion2 = JSON.parse(savedPreference);
      setIsVersion2(preferVersion2);
      
      if (preferVersion2) {
        document.body.classList.add('version-2');
        document.documentElement.style.setProperty('--transition-speed', '0.4s');
      } else {
        document.body.classList.remove('version-2');
        document.documentElement.style.setProperty('--transition-speed', '0.2s');
      }
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ isVersion2, toggleVersion }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
