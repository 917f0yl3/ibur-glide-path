import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import AdminLogin from '../components/AdminLogin';
import AdminDashboard from '../components/AdminDashboard';
import ThemeEditor from '../components/ThemeEditor';
import LoadingAnimation from '../components/LoadingAnimation';
import PagePreview from '../components/PagePreview';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { DatabaseZap, Palette, Sliders, Info, Layout, User, ArrowLeft } from 'lucide-react';
import { useTheme } from '../hooks/use-theme';
import MobileNavbar from '../components/MobileNavbar';
import AdminAccount from '../components/AdminAccount';
import { Badge } from '../components/ui/badge';
import { toast } from '../components/ui/use-toast';

const Admin = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [verifying2FA, setVerifying2FA] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedPage, setSelectedPage] = useState('home');
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  const [isEditingPage, setIsEditingPage] = useState(false);
  const { isVersion2 } = useTheme();

  useEffect(() => {
    const isAdmin = localStorage.getItem('busApp_adminAuthenticated') === 'true';
    setIsAuthenticated(isAdmin);
    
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
      
      <main className="container mx-auto px-1 sm:px-4 py-8 pt-28 md:pt-32 pb-24 md:pb-8">
        {isAuthenticated ? (
          <div className="animate-fade-in w-full max-w-6xl mx-auto">
            {showAccountSettings ? (
              <AdminAccount onClose={() => setShowAccountSettings(false)} />
            ) : isEditingPage ? (
              <div className="glass-container p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setIsEditingPage(false)}
                      className="p-2 rounded-md hover:bg-gray-100 text-gray-700"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </button>
                    <h2 className="text-2xl font-semibold">
                      Editing {selectedPage} Page
                      <Badge variant="outline" className="ml-2 text-xs">Live Preview</Badge>
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      toast({
                        title: "Changes saved",
                        description: `Your changes to the ${selectedPage} page have been saved.`
                      });
                      setIsEditingPage(false);
                    }}
                    className="px-4 py-2 bg-bus-primary text-white rounded-md hover:bg-bus-accent"
                  >
                    Save Changes
                  </button>
                </div>
                
                <div className="bg-white border rounded-xl overflow-hidden h-[70vh]">
                  <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                    <div className="flex gap-2">
                      <div className="h-3 w-3 rounded-full bg-red-500"></div>
                      <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                      <div className="h-3 w-3 rounded-full bg-green-500"></div>
                    </div>
                    <div className="px-3 py-1 bg-white border rounded text-sm text-gray-600 flex-1 text-center max-w-md mx-auto">
                      busconnect.app/{selectedPage.toLowerCase()}
                    </div>
                    <div className="w-16"></div>
                  </div>
                  <div className="w-full h-full">
                    <PagePreview pageName={selectedPage} isEditing={true} />
                  </div>
                </div>
              </div>
            ) : (
              <Tabs 
                defaultValue="dashboard" 
                value={activeTab} 
                onValueChange={setActiveTab}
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
                  <AdminDashboard onLogout={handleLogout} />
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
                            onClick={() => setSelectedPage(page.toLowerCase().replace(' ', '-'))}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                              selectedPage === page.toLowerCase().replace(' ', '-')
                                ? 'bg-bus-primary text-white'
                                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <div className="bg-white border rounded-xl p-4">
                      <div className="flex items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-medium">
                            {selectedPage.charAt(0).toUpperCase() + selectedPage.slice(1).replace('-', ' ')} Page
                          </h3>
                          <p className="text-sm text-gray-500">
                            URL: /{selectedPage === 'home' ? '' : selectedPage}
                          </p>
                        </div>
                        <button
                          onClick={() => setIsEditingPage(true)}
                          className="px-4 py-2 bg-bus-primary text-white rounded-md hover:bg-bus-accent text-sm"
                        >
                          Edit Page
                        </button>
                      </div>
                      
                      <div className="h-96 border rounded-lg overflow-hidden relative">
                        <div className="absolute inset-0 bg-gray-50 flex items-center justify-center">
                          <PagePreview pageName={selectedPage} />
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="theme">
                  <ThemeEditor />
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
