
import React, { useEffect, useState } from 'react';
import { Bus } from 'lucide-react';

interface LoadingAnimationProps {
  fullScreen?: boolean;
}

const LoadingAnimation: React.FC<LoadingAnimationProps> = ({ fullScreen = false }) => {
  const [showLoading, setShowLoading] = useState(true);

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
        fullScreen ? 'fixed inset-0 bg-white bg-opacity-90 backdrop-blur-sm z-50' : 'absolute inset-0 bg-white bg-opacity-60 backdrop-blur-sm z-20'
      }`}
    >
      <div className="loading-circle bg-white bg-opacity-40">
        <div className="loading-road"></div>
        <div className="loading-bus animate-bus-move">
          <Bus size={40} />
        </div>
      </div>
      <p className="mt-4 text-bus-primary font-medium animate-pulse-gentle">
        Loading...
      </p>
    </div>
  );
};

export default LoadingAnimation;
