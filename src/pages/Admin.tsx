
import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import AdminLogin from '../components/AdminLogin';
import AdminDashboard from '../components/AdminDashboard';
import ThemeEditor from '../components/ThemeEditor';
import LoadingAnimation from '../components/LoadingAnimation';
import PagePreview from '../components/PagePreview';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { DatabaseZap, Palette, Sliders, Info, Layout, User, Activity } from 'lucide-react';
import { useTheme } from '../hooks/use-theme';
import MobileNavbar from '../components/MobileNavbar';
import AdminAccount from '../components/AdminAccount';
import { useToast } from '../components/ui/use-toast';

const Admin = () => {
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedPage, setSelectedPage] = useState('home');
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  const [adminDataVersion, setAdminDataVersion] = useState(0);
  const { isVersion2 } = useTheme();

  // Check authentication status and load initial data
  useEffect(() => {
    // Check if the user is already authenticated
    const isAdmin = localStorage.getItem('busApp_adminAuthenticated') === 'true';
    setIsAuthenticated(isAdmin);
    
    // Simulate initial loading
    setTimeout(() => {
      setLoading(false);
    }, 800);
    
    // Set up polling for real-time updates
    const updateInterval = setInterval(() => {
      // Only increment data version if admin is authenticated
      if (isAdmin) {
        setAdminDataVersion(prev => prev + 1);
      }
    }, 15000); // Every 15 seconds to avoid excessive updates
    
    return () => clearInterval(updateInterval);
  }, []);

  // Handle tab changes with data refresh, but don't force a tab switch
  const handleTabChange = useCallback((value: string) => {
    setActiveTab(value);
    // Increment data version to trigger refresh
    setAdminDataVersion(prev => prev + 1);
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
    localStorage.setItem('busApp_adminAuthenticated', 'true');
    toast({
      title: "Login Successful",
      description: "Welcome to the Admin Dashboard",
      variant: "default",
    });
    // Force data refresh on login
    setAdminDataVersion(prev => prev + 1);
  };

  const handleLogout = () => {
    localStorage.removeItem('busApp_adminAuthenticated');
    setIsAuthenticated(false);
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out",
      variant: "default",
    });
  };

  if (loading) {
    return <LoadingAnimation />;
  }

  return (
    <div className="min-h-screen animated-bg">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 pt-28 md:pt-32 pb-24 md:pb-8">
        {isAuthenticated ? (
          <div className="animate-fade-in w-full max-w-6xl mx-auto">
            {showAccountSettings ? (
              <AdminAccount onClose={() => setShowAccountSettings(false)} />
            ) : (
              <Tabs 
                defaultValue="dashboard" 
                value={activeTab} 
                onValueChange={handleTabChange}
                className="w-full"
              >
                <div className={`glass-container p-4 mb-6 ${isVersion2 ? 'glass-modern' : ''}`}>
                  <div className="flex justify-between items-center">
                    <TabsList className="grid grid-cols-4 gap-2">
                      <TabsTrigger 
                        value="dashboard" 
                        className="flex items-center justify-center gap-1.5 py-2.5"
                      >
                        <DatabaseZap className="h-4 w-4" />
                        <span className="hidden sm:inline">Manage Data</span>
                        <span className="sm:hidden">Data</span>
                      </TabsTrigger>
                      <TabsTrigger 
                        value="pages" 
                        className="flex items-center justify-center gap-1.5 py-2.5"
                      >
                        <Layout className="h-4 w-4" />
                        <span className="hidden sm:inline">Page Editor</span>
                        <span className="sm:hidden">Pages</span>
                      </TabsTrigger>
                      <TabsTrigger 
                        value="theme" 
                        className="flex items-center justify-center gap-1.5 py-2.5"
                      >
                        <Palette className="h-4 w-4" />
                        <span className="hidden sm:inline">Theme Editor</span>
                        <span className="sm:hidden">Theme</span>
                      </TabsTrigger>
                      <TabsTrigger 
                        value="documentation" 
                        className="flex items-center justify-center gap-1.5 py-2.5"
                      >
                        <Info className="h-4 w-4" />
                        <span className="hidden sm:inline">Documentation</span>
                        <span className="sm:hidden">Docs</span>
                      </TabsTrigger>
                    </TabsList>
                    
                    <button
                      onClick={() => setShowAccountSettings(true)}
                      className="flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors bg-white/10 hover:bg-white/20 text-gray-700 hover:text-gray-900"
                    >
                      <User className="h-4 w-4" />
                      <span className="hidden sm:inline">Account</span>
                    </button>
                  </div>
                </div>
                
                <TabsContent value="dashboard">
                  <AdminDashboard 
                    onLogout={handleLogout} 
                    key={`admin-dashboard-${adminDataVersion}`} 
                  />
                </TabsContent>
                
                <TabsContent value="pages">
                  <div className="glass-container p-6">
                    <div className="mb-6">
                      <h2 className="text-2xl font-semibold mb-4 flex items-center">
                        <Layout className="h-5 w-5 text-bus-primary mr-2" />
                        Page Editor
                      </h2>
                      
                      <div className="flex flex-wrap gap-2 mb-6">
                        {['Home', 'Routes', 'Single Bus', 'Dashboard', 'Feedback'].map((page) => (
                          <button
                            key={page}
                            onClick={() => setSelectedPage(page)}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                              selectedPage === page
                                ? 'bg-bus-primary text-white'
                                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <PagePreview 
                      pageName={selectedPage} 
                      key={`page-preview-${selectedPage}-${adminDataVersion}`} 
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="theme">
                  <ThemeEditor 
                    key={`theme-editor-${adminDataVersion}`} 
                  />
                </TabsContent>
                
                <TabsContent value="documentation">
                  <div className="glass-container p-6">
                    <h2 className="text-2xl font-semibold mb-6 flex items-center">
                      <Info className="h-5 w-5 text-bus-primary mr-2" />
                      BusConnect App Documentation
                    </h2>
                    
                    <div className="space-y-6">
                      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <h3 className="text-lg font-medium mb-2 text-bus-primary">Features & Components</h3>
                        <ul className="list-disc list-inside space-y-2 text-gray-700">
                          <li><strong>Route Search:</strong> Find optimal routes between two locations</li>
                          <li><strong>Single Bus:</strong> View details about specific bus routes</li>
                          <li><strong>Dashboard:</strong> Track favorite routes and recent searches</li>
                          <li><strong>Admin Panel:</strong> Manage bus routes and announcements</li>
                          <li><strong>Theme Editor:</strong> Customize app appearance</li>
                          <li><strong>Page Editor:</strong> Live edit page layouts and styling</li>
                          <li><strong>Version Toggle:</strong> Switch between classic and 2.0 designs</li>
                        </ul>
                      </div>
                      
                      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <h3 className="text-lg font-medium mb-2 text-bus-primary">Styling & CSS Classes</h3>
                        <div className="space-y-4">
                          <div>
                            <p className="font-medium">Container & Layout Classes:</p>
                            <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.container</code> - Main container with auto margins</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.glass-container</code> - Semi-transparent container with blur</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.glass-card</code> - For card-like elements with glass effect</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.route-card</code> - Card styling for route information</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.animated-bg</code> - Animated background gradient</li>
                            </ul>
                          </div>
                          
                          <div>
                            <p className="font-medium">Animation Classes:</p>
                            <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.animate-fade-in</code> - Fade in animation</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.animate-scale-in</code> - Scale in animation</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.animate-float</code> - Gentle floating animation</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.animate-bounce-gentle</code> - Subtle bounce effect</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.animate-pulse-gentle</code> - Subtle pulsing effect</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.animate-spin-slow</code> - Slow spinning animation</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.animate-bus-wiggle</code> - Wiggle animation for bus icons</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.glow</code> - Glowing effect with pulsing shadow</li>
                            </ul>
                          </div>
                          
                          <div>
                            <p className="font-medium">Version 2.0 Specific Classes:</p>
                            <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.version-2</code> - Root class for version 2.0 styling</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.glass-modern</code> - Modern glass effect (darker)</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.text-gradient-primary</code> - Gradient text effect</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.btn-modern</code> - Modern button styling</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.card-modern</code> - Modern card styling</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">.input-modern</code> - Modern input styling</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <h3 className="text-lg font-medium mb-2 text-bus-primary">Important IDs & Components</h3>
                        <div className="space-y-4">
                          <div>
                            <p className="font-medium">Key Components:</p>
                            <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">Navbar</code> - Main navigation component (src/components/Navbar.tsx)</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">MobileNavbar</code> - Mobile-specific navigation (src/components/MobileNavbar.tsx)</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">RouteSearch</code> - Route search functionality (src/components/RouteSearch.tsx)</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">SingleBusSearch</code> - Bus route search (src/components/SingleBusSearch.tsx)</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">AdminDashboard</code> - Admin controls (src/components/AdminDashboard.tsx)</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">ThemeEditor</code> - Theme customization (src/components/ThemeEditor.tsx)</li>
                            </ul>
                          </div>
                          
                          <div>
                            <p className="font-medium">Main Pages:</p>
                            <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">Index</code> - Home page (src/pages/Index.tsx)</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">RouteSearchPage</code> - Route search page (src/pages/RouteSearchPage.tsx)</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">SingleBusRoutePage</code> - Bus route details (src/pages/SingleBusRoutePage.tsx)</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">Dashboard</code> - User dashboard (src/pages/Dashboard.tsx)</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">Admin</code> - Admin page (src/pages/Admin.tsx)</li>
                            </ul>
                          </div>
                          
                          <div>
                            <p className="font-medium">Utility Files:</p>
                            <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">index.css</code> - Main CSS file with all styles</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">BusContext.tsx</code> - Data management (src/context/BusContext.tsx)</li>
                              <li><code className="bg-gray-100 px-1 rounded text-bus-dark">use-theme.tsx</code> - Theme management (src/hooks/use-theme.tsx)</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <h3 className="text-lg font-medium mb-2 text-bus-primary">Making Custom Changes</h3>
                        <p className="text-gray-700 mb-3">To make changes to your app, follow these guidelines:</p>
                        
                        <div className="space-y-3">
                          <div>
                            <p className="font-medium">For Styling Changes:</p>
                            <ol className="list-decimal list-inside space-y-1 text-gray-700 text-sm">
                              <li>Use the Theme Editor for basic styling changes</li>
                              <li>For advanced CSS edits, add your custom CSS in the Advanced section</li>
                              <li>To permanently modify styles, edit the relevant component or index.css file</li>
                            </ol>
                          </div>
                          
                          <div>
                            <p className="font-medium">For Content Changes:</p>
                            <ol className="list-decimal list-inside space-y-1 text-gray-700 text-sm">
                              <li>Modify route data in the Admin Dashboard</li>
                              <li>For text content changes, edit the relevant component files</li>
                              <li>To add new features, create new components or extend existing ones</li>
                            </ol>
                          </div>
                          
                          <div>
                            <p className="font-medium">Tips for Clean Code:</p>
                            <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                              <li>Keep components small and focused</li>
                              <li>Reuse existing style classes when possible</li>
                              <li>Use the version toggle system for major design changes</li>
                              <li>Test all changes across different device sizes</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </div>
        ) : (
          <div className="animate-fade-in">
            <AdminLogin onLogin={handleLogin} />
          </div>
        )}
      </main>
      
      <MobileNavbar />
    </div>
  );
};

export default Admin;
