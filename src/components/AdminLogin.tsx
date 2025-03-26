
import React, { useState, useEffect } from 'react';
import { Lock, UserCircle, AlertCircle } from 'lucide-react';
import { Input } from './ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from './ui/input-otp';

interface AdminLoginProps {
  onLogin: () => void;
}

// Admin password - the actual password is "admin123"
const ADMIN_PASSWORD = "admin123";

const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState<'password' | '2fa'>('password');
  const [otpValue, setOtpValue] = useState('');
  const [is2FARequired, setIs2FARequired] = useState(false);

  // Load 2FA requirement from localStorage on component mount
  useEffect(() => {
    const stored2FAStatus = localStorage.getItem('busApp_2fa_enabled');
    setIs2FARequired(stored2FAStatus === 'true');
  }, []);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password === ADMIN_PASSWORD) {
      setError('');
      if (is2FARequired) {
        setStep('2fa');
      } else {
        completeLogin();
      }
    } else {
      setError('Invalid password. Please try again.');
    }
  };

  const handle2FASubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Get stored verification code from localStorage (in real app this would be proper validation)
    const storedCode = localStorage.getItem('busApp_2fa_code') || '123456';
    
    if (otpValue === storedCode) {
      completeLogin();
    } else {
      setError('Invalid verification code. Please try again.');
    }
  };

  const completeLogin = () => {
    localStorage.setItem('busApp_adminAuthenticated', 'true');
    onLogin();
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="glass-container p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-bus-primary bg-opacity-10 mb-4">
            <UserCircle className="h-8 w-8 text-bus-primary" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900">Admin Login</h2>
          <p className="text-gray-600 mt-1">
            {step === 'password' 
              ? 'Enter password to access admin panel' 
              : 'Enter verification code from your authenticator app'}
          </p>
        </div>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100 flex items-start gap-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        
        {step === 'password' ? (
          <form onSubmit={handlePasswordSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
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
                Continue
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handle2FASubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-3">
                  Verification Code
                </label>
                <div className="flex justify-center mb-2">
                  <InputOTP
                    maxLength={6}
                    value={otpValue}
                    onChange={(value) => setOtpValue(value)}
                    render={({ slots }) => (
                      <InputOTPGroup>
                        {slots.map((slot, index) => (
                          <InputOTPSlot key={index} {...slot} index={index} />
                        ))}
                      </InputOTPGroup>
                    )}
                  />
                </div>
                <p className="mt-2 text-xs text-gray-500 text-center">
                  Enter the 6-digit code from your authenticator app
                </p>
              </div>
              
              <button
                type="submit"
                className="w-full bg-bus-primary hover:bg-bus-accent text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Verify
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AdminLogin;
