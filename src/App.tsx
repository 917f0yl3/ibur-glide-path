
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { BusProvider } from "./context/BusContext";
import { ThemeProvider } from "./hooks/use-theme";
import Index from "./pages/Index";
import Admin from "./pages/Admin";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import SingleBusRoutePage from "./pages/SingleBusRoutePage";
import RouteSearchPage from "./pages/RouteSearchPage";
import FeedbackPage from "./pages/FeedbackPage";
import GeoViewPage from "./pages/GeoViewPage";

// Create a new QueryClient instance with specific configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <BusProvider>
        <ThemeProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/route-search" element={<RouteSearchPage />} />
              <Route path="/single-bus" element={<SingleBusRoutePage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route path="/geo-view" element={<GeoViewPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </ThemeProvider>
      </BusProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
