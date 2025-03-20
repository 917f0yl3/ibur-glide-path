
import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import AdminLogin from '../components/AdminLogin';
import AdminDashboard from '../components/AdminDashboard';
import LoadingAnimation from '../components/LoadingAnimation';

const Admin = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if the user is already authenticated
    const isAdmin = localStorage.getItem('busApp_adminAuthenticated') === 'true';
    setIsAuthenticated(isAdmin);
    
    // Simulate initial loading
    setTimeout(() => {
      setLoading(false);
    }, 800);
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('busApp_adminAuthenticated');
    setIsAuthenticated(false);
  };

  if (loading) {
    return <LoadingAnimation />;
  }

  return (
    <div className="min-h-screen animated-bg">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        {isAuthenticated ? (
          <div className="animate-fade-in">
            <AdminDashboard onLogout={handleLogout} />
          </div>
        ) : (
          <div className="animate-fade-in">
            <AdminLogin onLogin={handleLogin} />
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;
