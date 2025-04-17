
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Add Urdu font
const urduFontLink = document.createElement('link');
urduFontLink.rel = 'stylesheet';
urduFontLink.href = 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;500;600;700&display=swap';
document.head.appendChild(urduFontLink);

// Make sure to mount the app only when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  const rootElement = document.getElementById("root");
  
  if (rootElement) {
    createRoot(rootElement).render(<App />);
  } else {
    console.error("Root element not found!");
  }
});
