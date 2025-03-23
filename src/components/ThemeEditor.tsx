
import React, { useState, useEffect } from 'react';
import { 
  Palette, Check, PenTool, GalleryHorizontal, 
  Loader, Typography, Component, RefreshCw, 
  Save, X, ChevronDown, ChevronUp, 
  Eye, EyeOff, Sparkles, Bus, Star, PanelLeft 
} from 'lucide-react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { toast } from './ui/use-toast';
import { useTheme } from '../hooks/use-theme';

interface ThemeOption {
  id: string;
  name: string;
  value: string;
}

interface AnimationOption {
  id: string;
  name: string;
  value: string;
  preview: React.ReactNode;
}

const ThemeEditor: React.FC = () => {
  const { isVersion2, toggleVersion } = useTheme();
  
  // Theme editor state
  const [activeSection, setActiveSection] = useState<string | null>("colors");
  const [primaryColor, setPrimaryColor] = useState("#0EA5E9");
  const [accentColor, setAccentColor] = useState("#0284C7");
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [textColor, setTextColor] = useState("#111827");
  const [borderRadius, setBorderRadius] = useState("0.75rem");
  const [shadowStyle, setShadowStyle] = useState("shadow-lg");
  const [fontFamily, setFontFamily] = useState("sans-serif");
  const [selectedAnimation, setSelectedAnimation] = useState("fade-in");
  const [customCSS, setCustomCSS] = useState("");
  const [previewChanges, setPreviewChanges] = useState(false);
  
  // Color palette options
  const colorPalettes: ThemeOption[] = [
    { id: "default", name: "Default Blue", value: "#0EA5E9" },
    { id: "purple", name: "Modern Purple", value: "#8B5CF6" },
    { id: "green", name: "Eco Green", value: "#10B981" },
    { id: "amber", name: "Warm Amber", value: "#F59E0B" },
    { id: "rose", name: "Vibrant Rose", value: "#F43F5E" },
    { id: "indigo", name: "Deep Indigo", value: "#4F46E5" },
    { id: "cyan", name: "Ocean Cyan", value: "#06B6D4" },
    { id: "emerald", name: "Emerald", value: "#10B981" },
  ];
  
  // Font options
  const fontOptions: ThemeOption[] = [
    { id: "sans", name: "Sans-serif", value: "sans-serif" },
    { id: "serif", name: "Serif", value: "serif" },
    { id: "mono", name: "Monospace", value: "monospace" },
    { id: "inter", name: "Inter", value: "'Inter', sans-serif" },
    { id: "roboto", name: "Roboto", value: "'Roboto', sans-serif" },
    { id: "poppins", name: "Poppins", value: "'Poppins', sans-serif" },
    { id: "playfair", name: "Playfair Display", value: "'Playfair Display', serif" },
  ];
  
  // Border radius options
  const radiusOptions: ThemeOption[] = [
    { id: "none", name: "None", value: "0" },
    { id: "sm", name: "Small", value: "0.25rem" },
    { id: "md", name: "Medium", value: "0.5rem" },
    { id: "lg", name: "Large", value: "0.75rem" },
    { id: "xl", name: "Extra Large", value: "1rem" },
    { id: "2xl", name: "2XL", value: "1.5rem" },
    { id: "full", name: "Full", value: "9999px" },
  ];
  
  // Shadow options
  const shadowOptions: ThemeOption[] = [
    { id: "none", name: "None", value: "shadow-none" },
    { id: "sm", name: "Small", value: "shadow-sm" },
    { id: "md", name: "Medium", value: "shadow" },
    { id: "lg", name: "Large", value: "shadow-lg" },
    { id: "xl", name: "Extra Large", value: "shadow-xl" },
    { id: "2xl", name: "2XL", value: "shadow-2xl" },
    { id: "inner", name: "Inner", value: "shadow-inner" },
  ];
  
  // Animation options
  const animationOptions: AnimationOption[] = [
    { 
      id: "fade-in", 
      name: "Fade In", 
      value: "animate-fade-in",
      preview: <div className="animate-fade-in">Fade In</div>
    },
    { 
      id: "scale-in", 
      name: "Scale In", 
      value: "animate-scale-in", 
      preview: <div className="animate-scale-in">Scale In</div>
    },
    { 
      id: "float", 
      name: "Float", 
      value: "animate-float",
      preview: <div className="animate-float">Float</div>
    },
    { 
      id: "bounce", 
      name: "Bounce", 
      value: "animate-bounce-gentle",
      preview: <div className="animate-bounce-gentle">Bounce</div>
    },
    { 
      id: "pulse", 
      name: "Pulse", 
      value: "animate-pulse-gentle",
      preview: <div className="animate-pulse-gentle">Pulse</div>
    },
    { 
      id: "spin", 
      name: "Spin", 
      value: "animate-spin-slow",
      preview: <Star className="animate-spin-slow h-6 w-6" />
    },
    { 
      id: "wiggle", 
      name: "Wiggle", 
      value: "animate-bus-wiggle",
      preview: <Bus className="animate-bus-wiggle h-6 w-6" />
    },
    { 
      id: "slide-right", 
      name: "Slide Right", 
      value: "animate-slide-in-right",
      preview: <div className="animate-slide-in-right">Slide</div>
    },
    { 
      id: "glow", 
      name: "Glow", 
      value: "glow",
      preview: <div className="glow px-4 py-2 rounded-lg">Glow</div>
    },
  ];
  
  // Handle section toggle
  const toggleSection = (section: string) => {
    setActiveSection(activeSection === section ? null : section);
  };
  
  // Apply theme changes
  const handleApplyChanges = () => {
    // This is a simplified version - in a real app you would save these changes to a database
    try {
      // Simulate applying changes
      document.documentElement.style.setProperty('--primary', primaryColor);
      document.documentElement.style.setProperty('--accent', accentColor);
      
      // Apply custom CSS (this is just for demo, in a real app you'd have proper safeguards)
      if (customCSS.trim()) {
        const styleId = 'custom-theme-css';
        let styleTag = document.getElementById(styleId) as HTMLStyleElement;
        
        if (!styleTag) {
          styleTag = document.createElement('style');
          styleTag.id = styleId;
          document.head.appendChild(styleTag);
        }
        
        styleTag.innerHTML = customCSS;
      }
      
      toast({
        title: "Theme updated",
        description: "Your changes have been applied successfully.",
      });
    } catch (error) {
      toast({
        title: "Error applying theme",
        description: "There was a problem applying your changes.",
        variant: "destructive"
      });
    }
  };
  
  // Reset theme changes
  const handleResetChanges = () => {
    setPrimaryColor("#0EA5E9");
    setAccentColor("#0284C7");
    setBgColor("#FFFFFF");
    setTextColor("#111827");
    setBorderRadius("0.75rem");
    setShadowStyle("shadow-lg");
    setFontFamily("sans-serif");
    setSelectedAnimation("fade-in");
    setCustomCSS("");
    
    toast({
      title: "Theme reset",
      description: "All theme settings have been reset to default.",
    });
  };
  
  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center">
              <Palette className="h-5 w-5 text-bus-primary mr-2" />
              Theme Editor
            </h2>
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => setPreviewChanges(!previewChanges)}
                className="flex items-center px-3 py-1.5 text-sm font-medium rounded-md border border-gray-200 hover:bg-gray-50"
              >
                {previewChanges ? (
                  <>
                    <EyeOff className="h-4 w-4 mr-1.5" />
                    Hide Preview
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4 mr-1.5" />
                    Preview Changes
                  </>
                )}
              </button>
              <button 
                onClick={toggleVersion}
                className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md ${
                  isVersion2 
                    ? 'bg-gradient-to-r from-bus-primary to-bus-accent text-white' 
                    : 'border border-bus-light text-bus-primary'
                }`}
              >
                <Sparkles className="h-4 w-4 mr-1.5" />
                {isVersion2 ? "2.0 Active" : "Activate 2.0"}
              </button>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
          {/* Left sidebar with editor controls */}
          <div className="md:col-span-5 p-6 border-r border-gray-100">
            <div className="space-y-4">
              {/* Colors Section */}
              <div className="theme-editor-section">
                <button 
                  onClick={() => toggleSection('colors')}
                  className="w-full flex justify-between items-center"
                >
                  <span className="theme-editor-title">
                    <Palette className="h-4 w-4 text-bus-primary mr-2" />
                    Colors
                  </span>
                  {activeSection === 'colors' ? (
                    <ChevronUp className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  )}
                </button>
                
                {activeSection === 'colors' && (
                  <div className="mt-3 space-y-3 animate-fade-in">
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Primary Color</label>
                      <div className="flex items-center">
                        <input 
                          type="color" 
                          value={primaryColor} 
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="h-9 w-9 rounded-md border border-gray-300 mr-2 cursor-pointer"
                        />
                        <Input 
                          value={primaryColor} 
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Accent Color</label>
                      <div className="flex items-center">
                        <input 
                          type="color" 
                          value={accentColor} 
                          onChange={(e) => setAccentColor(e.target.value)}
                          className="h-9 w-9 rounded-md border border-gray-300 mr-2 cursor-pointer"
                        />
                        <Input 
                          value={accentColor} 
                          onChange={(e) => setAccentColor(e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Color Palette</label>
                      <div className="theme-color-picker">
                        {colorPalettes.map((color) => (
                          <button
                            key={color.id}
                            title={color.name}
                            onClick={() => {
                              setPrimaryColor(color.value);
                              setAccentColor(
                                colorPalettes.find(c => c.id === color.id)?.value || accentColor
                              );
                            }}
                            className={`theme-color-option ${
                              primaryColor === color.value ? 'theme-option-selected' : ''
                            }`}
                            style={{ backgroundColor: color.value }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Typography Section */}
              <div className="theme-editor-section">
                <button 
                  onClick={() => toggleSection('typography')}
                  className="w-full flex justify-between items-center"
                >
                  <span className="theme-editor-title">
                    <Typography className="h-4 w-4 text-bus-primary mr-2" />
                    Typography
                  </span>
                  {activeSection === 'typography' ? (
                    <ChevronUp className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  )}
                </button>
                
                {activeSection === 'typography' && (
                  <div className="mt-3 space-y-3 animate-fade-in">
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Font Family</label>
                      <select
                        value={fontFamily}
                        onChange={(e) => setFontFamily(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary text-sm"
                      >
                        {fontOptions.map(font => (
                          <option key={font.id} value={font.value}>{font.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Text Color</label>
                      <div className="flex items-center">
                        <input 
                          type="color" 
                          value={textColor} 
                          onChange={(e) => setTextColor(e.target.value)}
                          className="h-9 w-9 rounded-md border border-gray-300 mr-2 cursor-pointer"
                        />
                        <Input 
                          value={textColor} 
                          onChange={(e) => setTextColor(e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Shapes & Styles */}
              <div className="theme-editor-section">
                <button 
                  onClick={() => toggleSection('shapes')}
                  className="w-full flex justify-between items-center"
                >
                  <span className="theme-editor-title">
                    <PenTool className="h-4 w-4 text-bus-primary mr-2" />
                    Shapes & Styles
                  </span>
                  {activeSection === 'shapes' ? (
                    <ChevronUp className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  )}
                </button>
                
                {activeSection === 'shapes' && (
                  <div className="mt-3 space-y-3 animate-fade-in">
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Border Radius</label>
                      <select
                        value={borderRadius}
                        onChange={(e) => setBorderRadius(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary text-sm"
                      >
                        {radiusOptions.map(option => (
                          <option key={option.id} value={option.value}>{option.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Shadow Style</label>
                      <select
                        value={shadowStyle}
                        onChange={(e) => setShadowStyle(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary text-sm"
                      >
                        {shadowOptions.map(option => (
                          <option key={option.id} value={option.value}>{option.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Animations Section */}
              <div className="theme-editor-section">
                <button 
                  onClick={() => toggleSection('animations')}
                  className="w-full flex justify-between items-center"
                >
                  <span className="theme-editor-title">
                    <RefreshCw className="h-4 w-4 text-bus-primary mr-2" />
                    Animations
                  </span>
                  {activeSection === 'animations' ? (
                    <ChevronUp className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  )}
                </button>
                
                {activeSection === 'animations' && (
                  <div className="mt-3 space-y-3 animate-fade-in">
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Default Animation</label>
                      <select
                        value={selectedAnimation}
                        onChange={(e) => setSelectedAnimation(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-bus-primary text-sm"
                      >
                        {animationOptions.map(option => (
                          <option key={option.id} value={option.value}>{option.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="animation-preview bg-gray-50">
                      {animationOptions.find(a => a.value === selectedAnimation)?.preview || 
                        <div>Preview</div>}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Advanced Section */}
              <div className="theme-editor-section">
                <button 
                  onClick={() => toggleSection('advanced')}
                  className="w-full flex justify-between items-center"
                >
                  <span className="theme-editor-title">
                    <Component className="h-4 w-4 text-bus-primary mr-2" />
                    Advanced CSS
                  </span>
                  {activeSection === 'advanced' ? (
                    <ChevronUp className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  )}
                </button>
                
                {activeSection === 'advanced' && (
                  <div className="mt-3 space-y-3 animate-fade-in">
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Custom CSS</label>
                      <Textarea
                        value={customCSS}
                        onChange={(e) => setCustomCSS(e.target.value)}
                        placeholder=".my-custom-class { color: blue; }"
                        className="font-mono text-xs"
                        rows={6}
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Add custom CSS rules to enhance your theme.
                      </p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex justify-between pt-4 gap-2">
                <button
                  onClick={handleResetChanges}
                  className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <RefreshCw className="h-4 w-4 mr-1.5" />
                  Reset
                </button>
                <button
                  onClick={handleApplyChanges}
                  className="flex items-center justify-center px-4 py-2 bg-bus-primary text-white rounded-md hover:bg-bus-accent transition-colors"
                >
                  <Save className="h-4 w-4 mr-1.5" />
                  Apply Changes
                </button>
              </div>
            </div>
          </div>
          
          {/* Right side with preview */}
          <div className="md:col-span-7 p-6">
            {previewChanges ? (
              <div className="theme-preview animate-fade-in">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Theme Preview</h3>
                  <p className="text-sm text-gray-500">
                    This is a live preview of your theme changes.
                  </p>
                </div>
                
                <div 
                  className="p-4 rounded-lg border mb-4 transition-all"
                  style={{
                    backgroundColor: bgColor,
                    color: textColor,
                    borderRadius: borderRadius,
                    fontFamily: fontFamily,
                    boxShadow: shadowStyle === 'shadow-lg' ? '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' : 
                              shadowStyle === 'shadow-xl' ? '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' : 
                              shadowStyle === 'shadow-2xl' ? '0 25px 50px -12px rgba(0, 0, 0, 0.25)' : 
                              shadowStyle === 'shadow-sm' ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : 
                              shadowStyle === 'shadow' ? '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)' : 
                              shadowStyle === 'shadow-inner' ? 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)' : 'none',
                  }}
                >
                  <h4 style={{ color: primaryColor }} className="text-lg font-medium mb-2">
                    Sample Heading
                  </h4>
                  <p className="mb-4">This is what text will look like with your theme settings.</p>
                  
                  <div className="space-y-3">
                    <div 
                      className="p-3 rounded flex items-center gap-2"
                      style={{ 
                        backgroundColor: `${primaryColor}20`, 
                        borderRadius: borderRadius 
                      }}
                    >
                      <PanelLeft style={{ color: primaryColor }} className="h-5 w-5" />
                      <span>Sample component with primary color</span>
                    </div>
                    
                    <div className="flex gap-2">
                      <button 
                        className="px-4 py-2 text-white rounded"
                        style={{ 
                          backgroundColor: primaryColor,
                          borderRadius: borderRadius
                        }}
                      >
                        Primary Button
                      </button>
                      
                      <button 
                        className="px-4 py-2 text-white rounded"
                        style={{ 
                          backgroundColor: accentColor,
                          borderRadius: borderRadius
                        }}
                      >
                        Accent Button
                      </button>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <input 
                        type="text" 
                        placeholder="Sample input"
                        className="px-3 py-2 border rounded flex-1"
                        style={{ 
                          borderColor: `${primaryColor}50`,
                          borderRadius: borderRadius
                        }}
                      />
                      
                      <select
                        className="px-3 py-2 border rounded"
                        style={{ 
                          borderColor: `${primaryColor}50`,
                          borderRadius: borderRadius
                        }}
                      >
                        <option>Select...</option>
                        <option>Option 1</option>
                        <option>Option 2</option>
                      </select>
                    </div>
                    
                    <div 
                      className={`${selectedAnimation} px-4 py-3 rounded mt-2`}
                      style={{
                        backgroundColor: `${accentColor}15`,
                        borderRadius: borderRadius,
                        borderLeft: `4px solid ${accentColor}`
                      }}
                    >
                      <div className="text-sm">
                        Animated element with your selected animation
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded border border-gray-200 font-mono">
                  <div>Current Theme Settings:</div>
                  <div className="mt-1">Primary: {primaryColor}</div>
                  <div>Accent: {accentColor}</div>
                  <div>Border Radius: {borderRadius}</div>
                  <div>Font: {fontFamily}</div>
                  <div>Animation: {selectedAnimation}</div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full">
                <GalleryHorizontal className="h-16 w-16 text-gray-300" />
                <p className="mt-4 text-gray-500 text-center">
                  Enable preview to see your theme changes in real-time
                </p>
                <button
                  onClick={() => setPreviewChanges(true)}
                  className="mt-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                >
                  <Eye className="h-4 w-4 inline mr-1.5" />
                  Show Preview
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeEditor;
