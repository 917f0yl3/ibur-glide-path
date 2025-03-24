
import React, { useState } from 'react';
import { User, KeyRound, QrCode, Shield, Save, X } from 'lucide-react';
import { Input } from './ui/input';
import { useToast } from './ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import QRCode from 'qrcode.react';

interface AdminAccountProps {
  onClose: () => void;
}

const AdminAccount: React.FC<AdminAccountProps> = ({ onClose }) => {
  const { toast } = useToast();
  const [username, setUsername] = useState('admin');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [is2FASetupMode, setIs2FASetupMode] = useState(false);
  const [twoFASecret] = useState('JBSWY3DPEHPK3PXP'); // Sample secret, in production this would be generated securely
  const [verificationCode, setVerificationCode] = useState('');
  const [customAdminUrl, setCustomAdminUrl] = useState('/admin');
  
  const handlePasswordChange = () => {
    if (!currentPassword) {
      toast({
        title: "Error",
        description: "Please enter your current password",
        variant: "destructive"
      });
      return;
    }
    
    if (newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "New passwords do not match",
        variant: "destructive"
      });
      return;
    }
    
    // In a real application, we would verify the current password and save the new one
    toast({
      title: "Password updated",
      description: "Your password has been successfully changed"
    });
    
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };
  
  const handleUsernameChange = () => {
    if (!username) {
      toast({
        title: "Error",
        description: "Username cannot be empty",
        variant: "destructive"
      });
      return;
    }
    
    toast({
      title: "Username updated",
      description: `Your username has been changed to ${username}`
    });
  };
  
  const handle2FASetup = () => {
    if (!is2FAEnabled) {
      setIs2FASetupMode(true);
    } else {
      // Disable 2FA
      setIs2FAEnabled(false);
      toast({
        title: "2FA disabled",
        description: "Two-factor authentication has been disabled"
      });
    }
  };
  
  const verify2FACode = () => {
    // In a real app, we would verify the code against the generated secret
    // Here we'll just check if it's 6 digits
    if (verificationCode.length === 6 && /^\d+$/.test(verificationCode)) {
      setIs2FAEnabled(true);
      setIs2FASetupMode(false);
      toast({
        title: "2FA enabled",
        description: "Two-factor authentication has been successfully enabled"
      });
    } else {
      toast({
        title: "Invalid code",
        description: "Please enter a valid 6-digit verification code",
        variant: "destructive"
      });
    }
  };
  
  const handleCustomUrlChange = () => {
    if (!customAdminUrl.startsWith('/')) {
      toast({
        title: "Error",
        description: "URL must start with a / character",
        variant: "destructive"
      });
      return;
    }
    
    toast({
      title: "Admin URL updated",
      description: `The admin panel URL has been updated to ${customAdminUrl}`
    });
  };
  
  return (
    <div className="glass-container p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Account Settings</h2>
        <button 
          onClick={onClose}
          className="p-2 rounded-full hover:bg-gray-100 text-gray-500"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      
      <Tabs defaultValue="account" className="w-full">
        <TabsList className="grid grid-cols-3 mb-6">
          <TabsTrigger value="account" className="flex items-center gap-1.5">
            <User className="h-4 w-4" />
            <span>Account</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-1.5">
            <KeyRound className="h-4 w-4" />
            <span>Security</span>
          </TabsTrigger>
          <TabsTrigger value="urls" className="flex items-center gap-1.5">
            <Shield className="h-4 w-4" />
            <span>URLs</span>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="account" className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-medium mb-4">Account Information</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Username
                </label>
                <div className="flex gap-2">
                  <Input 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="flex-1"
                  />
                  <button
                    onClick={handleUsernameChange}
                    className="px-4 py-2 bg-bus-primary text-white rounded-md hover:bg-bus-accent transition-colors"
                  >
                    Save
                  </button>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <p className="text-sm text-gray-500 mb-4">
                  Your account is configured with admin privileges. This allows you to access the admin dashboard and make changes to the application.
                </p>
              </div>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="security" className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-medium mb-4">Change Password</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Password
                </label>
                <Input 
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter your current password"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Password
                </label>
                <Input 
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter a new password"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm New Password
                </label>
                <Input 
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                />
              </div>
              
              <button
                onClick={handlePasswordChange}
                className="w-full px-4 py-2 bg-bus-primary text-white rounded-md hover:bg-bus-accent transition-colors"
              >
                Change Password
              </button>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-medium mb-4">Two-Factor Authentication</h3>
            
            {is2FASetupMode ? (
              <div className="space-y-4">
                <p className="text-sm text-gray-600 mb-2">
                  Scan the QR code below with an authenticator app such as Google Authenticator or Authy.
                </p>
                
                <div className="flex justify-center p-4 bg-gray-50 rounded-lg">
                  <QRCode 
                    value={`otpauth://totp/BusConnect:${username}?secret=${twoFASecret}&issuer=BusConnect`} 
                    size={180}
                    level="H"
                    includeMargin={true}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Verification Code
                  </label>
                  <Input 
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, '').substring(0, 6))}
                    placeholder="Enter 6-digit code"
                    maxLength={6}
                  />
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => setIs2FASetupMode(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={verify2FACode}
                    className="flex-1 px-4 py-2 bg-bus-primary text-white rounded-md hover:bg-bus-accent transition-colors"
                  >
                    Verify
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-medium">
                      {is2FAEnabled ? "Two-factor authentication is enabled" : "Protect your account with 2FA"}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {is2FAEnabled 
                        ? "Your account is protected with an additional security layer." 
                        : "Add an extra layer of security by requiring a code from your authenticator app."}
                    </p>
                  </div>
                  <div className={`p-2 rounded-full ${is2FAEnabled ? 'bg-green-100' : 'bg-gray-100'}`}>
                    <QrCode className={`h-6 w-6 ${is2FAEnabled ? 'text-green-600' : 'text-gray-400'}`} />
                  </div>
                </div>
                
                <button
                  onClick={handle2FASetup}
                  className={`w-full px-4 py-2 rounded-md transition-colors ${
                    is2FAEnabled 
                      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' 
                      : 'bg-bus-primary text-white hover:bg-bus-accent'
                  }`}
                >
                  {is2FAEnabled ? "Disable 2FA" : "Set up 2FA"}
                </button>
              </div>
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="urls" className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-medium mb-4">Customize URLs</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Admin Panel URL
                </label>
                <div className="flex gap-2">
                  <Input 
                    value={customAdminUrl}
                    onChange={(e) => setCustomAdminUrl(e.target.value)}
                    className="flex-1"
                    placeholder="/admin"
                  />
                  <button
                    onClick={handleCustomUrlChange}
                    className="px-4 py-2 bg-bus-primary text-white rounded-md hover:bg-bus-accent transition-colors"
                  >
                    <Save className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Changing this URL will affect where you access the admin panel. Make sure to remember it!
                </p>
              </div>
              
              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">Other Pages</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Home Page
                    </label>
                    <Input value="/" disabled className="bg-gray-50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Route Search
                    </label>
                    <Input value="/routes" disabled className="bg-gray-50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bus Details
                    </label>
                    <Input value="/single-bus" disabled className="bg-gray-50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dashboard
                    </label>
                    <Input value="/dashboard" disabled className="bg-gray-50" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminAccount;
