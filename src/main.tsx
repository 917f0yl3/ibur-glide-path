
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Make sure to mount the app only when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  const rootElement = document.getElementById("root");
  
  if (rootElement) {
    createRoot(rootElement).render(<App />);
  } else {
    console.error("Root element not found!");
  }
});
