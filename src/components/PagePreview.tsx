
import React from 'react';
import Index from '../pages/Index';
import RouteSearchPage from '../pages/RouteSearchPage';
import SingleBusRoutePage from '../pages/SingleBusRoutePage';
import Dashboard from '../pages/Dashboard';
import FeedbackPage from '../pages/FeedbackPage';
import NotFound from '../pages/NotFound';

export interface PagePreviewProps {
  pageName: string;
  isEditing?: boolean;
}

const PagePreview: React.FC<PagePreviewProps> = ({ pageName, isEditing = false }) => {
  // The component implementation can use the isEditing prop to determine
  // whether to show editing controls or other UI elements
  
  switch (pageName.toLowerCase()) {
    case 'home':
      return <Index />;
    case 'route-search':
      return <RouteSearchPage />;
    case 'single-bus':
      return <SingleBusRoutePage />;
    case 'dashboard':
      return <Dashboard />;
    case 'feedback':
      return <FeedbackPage />;
    default:
      return <div className="p-4">Page not found</div>;
  }
};

export default PagePreview;
