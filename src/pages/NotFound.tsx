
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft, AlertCircle } from "lucide-react";
import Navbar from "../components/Navbar";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen animated-bg">
      <Navbar />
      
      <div className="container mx-auto flex items-center justify-center py-16 px-4">
        <div className="glass-container p-8 text-center max-w-lg">
          <AlertCircle className="mx-auto h-16 w-16 text-bus-primary mb-6" />
          <h1 className="text-4xl font-bold mb-4 text-gray-900">404</h1>
          <p className="text-xl text-gray-700 mb-8">
            Oops! We couldn't find the page you're looking for.
          </p>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center px-6 py-3 bg-bus-primary text-white rounded-lg hover:bg-bus-accent transition-colors"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            Return to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
