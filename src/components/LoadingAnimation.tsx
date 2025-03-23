
import React, { useEffect, useState } from 'react';
import { Bus } from 'lucide-react';
import { useTheme } from '../hooks/use-theme';

interface LoadingAnimationProps {
  fullScreen?: boolean;
}

const LoadingAnimation: React.FC<LoadingAnimationProps> = ({ fullScreen = false }) => {
  const [showLoading, setShowLoading] = useState(true);
  const { isVersion2 } = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (!showLoading && !fullScreen) return null;

  return (
    <div 
      className={`flex flex-col justify-center items-center ${
        fullScreen 
          ? isVersion2 
            ? 'fixed inset-0 bg-black/70 backdrop-blur-lg z-50' 
            : 'fixed inset-0 bg-white bg-opacity-90 backdrop-blur-sm z-50' 
          : isVersion2
            ? 'absolute inset-0 bg-black/70 backdrop-blur-lg z-20'
            : 'absolute inset-0 bg-white bg-opacity-60 backdrop-blur-sm z-20'
      }`}
    >
      {isVersion2 ? (
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light opacity-30 animate-ping absolute"></div>
          <div className="w-24 h-24 rounded-full flex items-center justify-center bg-black/30 backdrop-blur-lg border border-white/10">
            <Bus size={40} className="text-white animate-pulse" />
          </div>
        </div>
      ) : (
        <div className="loading-circle bg-white bg-opacity-40">
          <div className="loading-road"></div>
          <div className="loading-bus animate-bus-move">
            <Bus size={40} />
          </div>
        </div>
      )}
      
      <p className={`mt-4 font-medium animate-pulse-gentle ${
        isVersion2 
          ? 'text-white bg-gradient-to-r from-bus-primary via-bus-accent to-bus-light bg-clip-text text-transparent' 
          : 'text-bus-primary'
      }`}>
        Loading...
      </p>
    </div>
  );
};

export default LoadingAnimation;
