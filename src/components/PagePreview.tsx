
import React, { useState, useEffect } from 'react';
import { useTheme } from '@/hooks/use-theme';
import { ChevronDown, ChevronUp, Code, Copy, Eye, Edit, Save, X, Undo, Plus, Minus, Trash2, Settings } from 'lucide-react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import CustomColorPicker from './CustomColorPicker';
import { toast } from './ui/use-toast';

interface PagePreviewProps {
  pageName: string;
}

interface ElementMetadata {
  id: string;
  type: string;
  name: string;
  className?: string;
  style?: React.CSSProperties;
  attributes?: Record<string, string>;
  children?: ElementMetadata[];
}

const PagePreview: React.FC<PagePreviewProps> = ({ pageName }) => {
  const { isVersion2 } = useTheme();
  const [loading, setLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(true);
  const [showCode, setShowCode] = useState(false);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [cssProperties, setCssProperties] = useState<Record<string, string>>({});
  const [customCSS, setCustomCSS] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  
  const [pageStructure, setPageStructure] = useState<ElementMetadata[]>([
    {
      id: 'header',
      type: 'div',
      name: 'Header',
      className: 'bg-white p-4 shadow-sm',
      children: [
        {
          id: 'nav',
          type: 'nav',
          name: 'Navigation',
          className: 'flex justify-between items-center',
          children: [
            {
              id: 'logo',
              type: 'div',
              name: 'Logo',
              className: 'text-xl font-bold text-bus-primary',
              style: { color: '#0EA5E9' }
            },
            {
              id: 'nav-links',
              type: 'div',
              name: 'Nav Links',
              className: 'flex space-x-4',
              children: [
                {
                  id: 'link-1',
                  type: 'a',
                  name: 'Home',
                  className: 'text-gray-700 hover:text-bus-primary',
                  attributes: { href: '#' }
                },
                {
                  id: 'link-2',
                  type: 'a',
                  name: 'About',
                  className: 'text-gray-700 hover:text-bus-primary',
                  attributes: { href: '#' }
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'main',
      type: 'main',
      name: 'Main Content',
      className: 'container mx-auto p-4',
      children: [
        {
          id: 'hero',
          type: 'section',
          name: 'Hero Section',
          className: 'bg-gray-50 rounded-lg p-8 mb-6',
          children: [
            {
              id: 'heading',
              type: 'h1',
              name: 'Main Heading',
              className: 'text-3xl font-bold text-gray-900 mb-4'
            },
            {
              id: 'subheading',
              type: 'p',
              name: 'Subheading',
              className: 'text-lg text-gray-600 mb-4'
            },
            {
              id: 'cta',
              type: 'button',
              name: 'CTA Button',
              className: 'bg-bus-primary text-white px-6 py-2 rounded-md',
              style: { backgroundColor: '#0EA5E9' }
            }
          ]
        },
        {
          id: 'features',
          type: 'section',
          name: 'Features Section',
          className: 'grid grid-cols-1 md:grid-cols-3 gap-6 mb-6',
          children: [
            {
              id: 'feature-1',
              type: 'div',
              name: 'Feature Card 1',
              className: 'border rounded-lg p-4',
              children: [
                {
                  id: 'feature-title-1',
                  type: 'h3',
                  name: 'Feature Title',
                  className: 'text-xl font-semibold mb-2'
                },
                {
                  id: 'feature-desc-1',
                  type: 'p',
                  name: 'Feature Description',
                  className: 'text-gray-600'
                }
              ]
            },
            {
              id: 'feature-2',
              type: 'div',
              name: 'Feature Card 2',
              className: 'border rounded-lg p-4',
              children: [
                {
                  id: 'feature-title-2',
                  type: 'h3',
                  name: 'Feature Title',
                  className: 'text-xl font-semibold mb-2'
                },
                {
                  id: 'feature-desc-2',
                  type: 'p',
                  name: 'Feature Description',
                  className: 'text-gray-600'
                }
              ]
            },
            {
              id: 'feature-3',
              type: 'div',
              name: 'Feature Card 3',
              className: 'border rounded-lg p-4',
              children: [
                {
                  id: 'feature-title-3',
                  type: 'h3',
                  name: 'Feature Title',
                  className: 'text-xl font-semibold mb-2'
                },
                {
                  id: 'feature-desc-3',
                  type: 'p',
                  name: 'Feature Description',
                  className: 'text-gray-600'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'footer',
      type: 'footer',
      name: 'Footer',
      className: 'bg-gray-900 text-white p-6',
      children: [
        {
          id: 'footer-content',
          type: 'div',
          name: 'Footer Content',
          className: 'container mx-auto',
          children: [
            {
              id: 'copyright',
              type: 'p',
              name: 'Copyright',
              className: 'text-center text-gray-400'
            }
          ]
        }
      ]
    }
  ]);

  useEffect(() => {
    // Simulate loading page structure for the selected page
    const timer = setTimeout(() => {
      setLoading(false);
      
      // In a real application, you would fetch this data from an API
      // based on the pageName parameter
      
    }, 800);
    
    return () => clearTimeout(timer);
  }, [pageName]);

  const handleElementClick = (elementId: string) => {
    setSelectedElement(elementId === selectedElement ? null : elementId);
    
    // Find the element in the page structure
    const findElement = (elements: ElementMetadata[]): ElementMetadata | null => {
      for (const element of elements) {
        if (element.id === elementId) {
          return element;
        }
        if (element.children) {
          const found = findElement(element.children);
          if (found) return found;
        }
      }
      return null;
    };
    
    const element = findElement(pageStructure);
    if (element) {
      // Extract CSS properties from className and style
      const styleProps: Record<string, string> = {};
      if (element.style) {
        Object.entries(element.style).forEach(([key, value]) => {
          styleProps[key] = value.toString();
        });
      }
      setCssProperties(styleProps);
    }
  };

  const renderElementEditor = () => {
    if (!selectedElement) return null;
    
    // Find the element in the page structure
    const findElement = (elements: ElementMetadata[]): ElementMetadata | null => {
      for (const element of elements) {
        if (element.id === selectedElement) {
          return element;
        }
        if (element.children) {
          const found = findElement(element.children);
          if (found) return found;
        }
      }
      return null;
    };
    
    const element = findElement(pageStructure);
    if (!element) return null;
    
    return (
      <div className="mt-4 p-4 border rounded-lg bg-white shadow-sm animate-fade-in">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-medium">{element.name} Properties</h3>
          <button 
            onClick={() => setSelectedElement(null)}
            className="p-1 rounded-full hover:bg-gray-100 text-gray-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        
        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Element Type</label>
            <Input value={element.type} disabled className="bg-gray-50" />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">Element Name</label>
            <Input 
              value={element.name} 
              onChange={(e) => {
                // Update element name
                const updateElementName = (elements: ElementMetadata[]): ElementMetadata[] => {
                  return elements.map(el => {
                    if (el.id === selectedElement) {
                      return { ...el, name: e.target.value };
                    }
                    if (el.children) {
                      return { ...el, children: updateElementName(el.children) };
                    }
                    return el;
                  });
                };
                
                setPageStructure(updateElementName(pageStructure));
              }} 
            />
          </div>
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">CSS Classes</label>
            <Input 
              value={element.className || ''} 
              onChange={(e) => {
                // Update element classes
                const updateElementClasses = (elements: ElementMetadata[]): ElementMetadata[] => {
                  return elements.map(el => {
                    if (el.id === selectedElement) {
                      return { ...el, className: e.target.value };
                    }
                    if (el.children) {
                      return { ...el, children: updateElementClasses(el.children) };
                    }
                    return el;
                  });
                };
                
                setPageStructure(updateElementClasses(pageStructure));
              }} 
            />
          </div>
          
          {element.type === 'div' || element.type === 'section' ? (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-sm text-gray-700">Background Color</label>
                {element.style?.backgroundColor && (
                  <button
                    onClick={() => {
                      // Update element style
                      const updateElementStyle = (elements: ElementMetadata[]): ElementMetadata[] => {
                        return elements.map(el => {
                          if (el.id === selectedElement) {
                            const newStyle = { ...el.style };
                            delete newStyle.backgroundColor;
                            return { ...el, style: Object.keys(newStyle).length > 0 ? newStyle : undefined };
                          }
                          if (el.children) {
                            return { ...el, children: updateElementStyle(el.children) };
                          }
                          return el;
                        });
                      };
                      
                      setPageStructure(updateElementStyle(pageStructure));
                    }}
                    className="text-xs text-red-500"
                  >
                    Reset
                  </button>
                )}
              </div>
              <div className="color-picker-container">
                <CustomColorPicker
                  color={element.style?.backgroundColor as string || '#ffffff'}
                  onChange={(color) => {
                    // Update element style
                    const updateElementStyle = (elements: ElementMetadata[]): ElementMetadata[] => {
                      return elements.map(el => {
                        if (el.id === selectedElement) {
                          const newStyle = { ...el.style, backgroundColor: color };
                          return { ...el, style: newStyle };
                        }
                        if (el.children) {
                          return { ...el, children: updateElementStyle(el.children) };
                        }
                        return el;
                      });
                    };
                    
                    setPageStructure(updateElementStyle(pageStructure));
                  }}
                />
              </div>
            </div>
          ) : null}
          
          {element.type === 'h1' || element.type === 'h2' || element.type === 'h3' || 
           element.type === 'p' || element.type === 'a' || element.type === 'button' ? (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-sm text-gray-700">Text Color</label>
                {element.style?.color && (
                  <button
                    onClick={() => {
                      // Update element style
                      const updateElementStyle = (elements: ElementMetadata[]): ElementMetadata[] => {
                        return elements.map(el => {
                          if (el.id === selectedElement) {
                            const newStyle = { ...el.style };
                            delete newStyle.color;
                            return { ...el, style: Object.keys(newStyle).length > 0 ? newStyle : undefined };
                          }
                          if (el.children) {
                            return { ...el, children: updateElementStyle(el.children) };
                          }
                          return el;
                        });
                      };
                      
                      setPageStructure(updateElementStyle(pageStructure));
                    }}
                    className="text-xs text-red-500"
                  >
                    Reset
                  </button>
                )}
              </div>
              <div className="color-picker-container">
                <CustomColorPicker
                  color={element.style?.color as string || '#000000'}
                  onChange={(color) => {
                    // Update element style
                    const updateElementStyle = (elements: ElementMetadata[]): ElementMetadata[] => {
                      return elements.map(el => {
                        if (el.id === selectedElement) {
                          const newStyle = { ...el.style, color };
                          return { ...el, style: newStyle };
                        }
                        if (el.children) {
                          return { ...el, children: updateElementStyle(el.children) };
                        }
                        return el;
                      });
                    };
                    
                    setPageStructure(updateElementStyle(pageStructure));
                  }}
                />
              </div>
            </div>
          ) : null}
          
          {element.attributes && Object.keys(element.attributes).length > 0 && (
            <div>
              <label className="block text-sm text-gray-700 mb-1">Attributes</label>
              {Object.entries(element.attributes).map(([key, value]) => (
                <div key={key} className="flex items-center space-x-2 mb-2">
                  <Input 
                    value={key} 
                    disabled 
                    className="w-1/3 bg-gray-50" 
                  />
                  <Input 
                    value={value} 
                    onChange={(e) => {
                      // Update attribute value
                      const updateAttributeValue = (elements: ElementMetadata[]): ElementMetadata[] => {
                        return elements.map(el => {
                          if (el.id === selectedElement && el.attributes) {
                            return { 
                              ...el, 
                              attributes: { 
                                ...el.attributes, 
                                [key]: e.target.value 
                              } 
                            };
                          }
                          if (el.children) {
                            return { ...el, children: updateAttributeValue(el.children) };
                          }
                          return el;
                        });
                      };
                      
                      setPageStructure(updateAttributeValue(pageStructure));
                    }} 
                    className="w-2/3" 
                  />
                </div>
              ))}
            </div>
          )}
          
          <div>
            <label className="block text-sm text-gray-700 mb-1">Advanced CSS</label>
            <Textarea
              value={customCSS}
              onChange={(e) => setCustomCSS(e.target.value)}
              placeholder=".my-element { property: value; }"
              className="font-mono text-xs"
              rows={4}
            />
            <p className="mt-1 text-xs text-gray-500">
              Add custom CSS rules for this element.
            </p>
          </div>
        </div>
        
        <div className="flex justify-end space-x-2 mt-4">
          <button
            onClick={() => {
              toast({
                title: "Changes applied",
                description: "Your changes have been saved to the element.",
              });
            }}
            className="px-3 py-1.5 text-sm rounded bg-bus-primary text-white hover:bg-bus-accent"
          >
            Apply Changes
          </button>
        </div>
      </div>
    );
  };

  const renderPageStructure = (elements: ElementMetadata[], depth = 0) => {
    return (
      <div className="space-y-1" style={{ marginLeft: `${depth * 12}px` }}>
        {elements.map((element) => (
          <div key={element.id}>
            <div 
              className={`py-1 px-2 rounded cursor-pointer flex items-center justify-between ${
                selectedElement === element.id 
                  ? 'bg-bus-primary/10 border-l-2 border-bus-primary' 
                  : 'hover:bg-gray-100'
              }`}
              onClick={() => handleElementClick(element.id)}
            >
              <div className="flex items-center">
                <span className="text-sm font-medium text-gray-700">
                  {element.name}
                </span>
                <span className="ml-2 text-xs text-gray-500">
                  &lt;{element.type}&gt;
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <button className="p-1 text-gray-500 hover:text-gray-700 rounded-full">
                  <Settings className="h-3 w-3" />
                </button>
                {depth === 0 && (
                  <button className="p-1 text-gray-500 hover:text-red-500 rounded-full">
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
            {element.children && element.children.length > 0 && (
              renderPageStructure(element.children, depth + 1)
            )}
          </div>
        ))}
      </div>
    );
  };

  // Create a mock rendered HTML based on the page structure
  const renderPreviewHtml = (elements: ElementMetadata[]) => {
    const renderElement = (element: ElementMetadata) => {
      let content;
      switch (element.type) {
        case 'h1':
          content = 'Main Heading Text';
          break;
        case 'h2':
        case 'h3':
          content = 'Heading Text';
          break;
        case 'p':
          content = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.';
          break;
        case 'button':
          content = 'Button Text';
          break;
        case 'a':
          content = element.name || 'Link';
          break;
        default:
          content = null;
      }

      return (
        <div 
          key={element.id}
          className={`preview-element ${element.className || ''} ${selectedElement === element.id ? 'outline outline-2 outline-blue-500' : ''}`}
          style={{ ...element.style, position: 'relative' }}
          onClick={(e) => {
            e.stopPropagation();
            handleElementClick(element.id);
          }}
        >
          {content}
          {element.children && element.children.length > 0 && (
            <div className="children-container">
              {element.children.map(renderElement)}
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="preview-container w-full">
        {elements.map(renderElement)}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-gray-400">Loading page editor...</div>
      </div>
    );
  }

  return (
    <div className={`page-editor-container bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden ${isVersion2 ? 'glass-modern' : ''}`}>
      <div className="p-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            Page Editor: {pageName}
          </h2>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setShowPreview(!showPreview)}
              className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md ${
                showPreview 
                  ? 'bg-bus-primary text-white' 
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Eye className="h-4 w-4 mr-1.5" />
              Preview
            </button>
            <button 
              onClick={() => setShowCode(!showCode)}
              className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md ${
                showCode 
                  ? 'bg-gray-800 text-white' 
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Code className="h-4 w-4 mr-1.5" />
              Code
            </button>
            <button 
              onClick={() => {
                toast({
                  title: "Changes saved",
                  description: "Your page edits have been successfully saved.",
                });
              }}
              className="flex items-center px-3 py-1.5 text-sm font-medium rounded-md bg-green-600 text-white hover:bg-green-700"
            >
              <Save className="h-4 w-4 mr-1.5" />
              Save Changes
            </button>
          </div>
        </div>
      </div>
      
      <div className="editor-main-area flex flex-col md:flex-row">
        <div className="element-tree w-full md:w-64 border-r border-gray-200 bg-gray-50 p-4 overflow-y-auto max-h-[600px]">
          <div className="mb-3 flex justify-between items-center">
            <h3 className="text-sm font-semibold text-gray-700">Page Structure</h3>
            <button className="p-1 rounded-full hover:bg-gray-200 text-gray-600">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          
          {renderPageStructure(pageStructure)}
        </div>
        
        <div className="preview-area flex-1 overflow-hidden">
          {showPreview ? (
            <div className="preview-wrapper p-4 overflow-y-auto min-h-[400px] max-h-[600px]">
              {renderPreviewHtml(pageStructure)}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full min-h-[400px]">
              <button
                onClick={() => setShowPreview(true)}
                className="flex flex-col items-center justify-center p-6 text-gray-500 hover:text-gray-700"
              >
                <Eye className="h-10 w-10 mb-2" />
                <span>Click to show preview</span>
              </button>
            </div>
          )}
          
          {showCode && (
            <div className="code-panel border-t border-gray-200 bg-gray-900 text-white p-4 overflow-auto max-h-[300px]">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-medium text-gray-300">HTML Code</h3>
                <button 
                  onClick={() => {
                    toast({
                      title: "Code copied",
                      description: "HTML code has been copied to clipboard.",
                    });
                  }}
                  className="flex items-center text-xs text-gray-400 hover:text-white"
                >
                  <Copy className="h-3 w-3 mr-1" />
                  Copy
                </button>
              </div>
              <pre className="text-xs font-mono">
                <code>
                  {/* Mock HTML code */}
                  {`<!DOCTYPE html>
<html>
<head>
  <title>Page Editor - ${pageName}</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <header class="bg-white p-4 shadow-sm">
    <nav class="flex justify-between items-center">
      <div class="text-xl font-bold text-bus-primary">Logo</div>
      <div class="flex space-x-4">
        <a href="#" class="text-gray-700 hover:text-bus-primary">Home</a>
        <a href="#" class="text-gray-700 hover:text-bus-primary">About</a>
      </div>
    </nav>
  </header>

  <main class="container mx-auto p-4">
    <!-- Content goes here -->
  </main>

  <footer class="bg-gray-900 text-white p-6">
    <div class="container mx-auto">
      <p class="text-center text-gray-400">&copy; 2023 BusConnect. All rights reserved.</p>
    </div>
  </footer>
</body>
</html>`}
                </code>
              </pre>
            </div>
          )}
        </div>
        
        <div className="properties-panel w-full md:w-80 border-l border-gray-200 bg-gray-50 p-4 overflow-y-auto max-h-[600px]">
          {selectedElement ? (
            renderElementEditor()
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Edit className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>Select an element to edit its properties</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PagePreview;
