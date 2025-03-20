
import React, { useState } from 'react';
import { Lock, UserCircle } from 'lucide-react';

interface AdminLoginProps {
  onLogin: () => void;
}

// Admin password hash - the actual password is "admin123"
const ADMIN_PASSWORD_HASH = "cc03e747a6afbbcbf8be7668acfebee5";

const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Simple hash function for demo purposes
  const hashPassword = (password: string) => {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return hash.toString(16);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // In a real app, you'd use a secure hashing algorithm and not send passwords over the network
    const hashedPassword = hashPassword(password);
    
    if (hashedPassword === ADMIN_PASSWORD_HASH) {
      setError('');
      onLogin();
      localStorage.setItem('busApp_adminAuthenticated', 'true');
    } else {
      setError('Invalid password. Please try again.');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="glass-container p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-bus-primary bg-opacity-10 mb-4">
            <UserCircle className="h-8 w-8 text-bus-primary" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900">Admin Login</h2>
          <p className="text-gray-600 mt-1">Enter password to access admin panel</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary"
                  placeholder="Enter your password"
                  required
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Default password: admin123
              </p>
            </div>
            
            <button
              type="submit"
              className="w-full bg-bus-primary hover:bg-bus-accent text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
            >
              Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
