
import React, { createContext, useContext, useState, useEffect } from 'react';

// Define language type
type Language = 'en' | 'ur';

// Define translations type
type Translations = {
  [key in Language]: {
    [key: string]: string;
  };
};

// Create translations object
const translations: Translations = {
  en: {
    // Navigation
    home: "Home",
    routeSearch: "Route Search",
    busRoutes: "Bus Routes",
    dashboard: "Dashboard",
    admin: "Admin",
    updates: "Updates",
    find: "Find",
    search: "Search",
    feedback: "Feedback",
    
    // Home page
    appTitle: "BusConnect",
    appTagline: "Find the perfect route for your journey with our intelligent bus route recommendation system.",
    routeSearchDesc: "Find the best route from A to B",
    busRoutesDesc: "View detailed routes by bus",
    favoriteRoutes: "Favorite Routes",
    recentSearches: "Recent Searches",
    availableBusRoutes: "Available Bus Routes",
    
    // Route search
    from: "From",
    to: "To",
    searchRoutes: "Search Routes",
    enterStartLocation: "Enter starting location",
    enterDestination: "Enter destination",
    clearSearch: "Clear",
    fare: "Fare",
    stop: "stop",
    stops: "stops",
    noRouteFound: "No Routes Found",
    noRouteFoundDesc: "We couldn't find any routes. Please try different stops or contact customer service.",
    routesFound: "routes found from",
    directRoute: "Direct Route",
    connectionRoute: "Connection Route",
    bus: "Bus",
    buses: "Buses",
    transfer: "Transfer",
    transfers: "Transfers",
    boardHere: "Board here",
    transferAndBoard: "Transfer and board here",
    intermediateStop: "intermediate stop",
    intermediateStops: "intermediate stops",
    getOffAndTransfer: "Get off and transfer to next bus",
    arriveAtDestination: "Arrive at destination",
    transferRequired: "Transfer Required",
    multipleTransfersRequired: "Multiple Transfers Required",
    transferMsg: "This route requires changing buses. Make sure to get off at the transfer point(s) and board the next bus.",
    shortest: "Shortest",
    selectRoute: "Select a route",
    alternativeRoutes: "alternative routes",
    
    // Footer
    copyright: "All rights reserved.",
    madewith: "Made with",
    by: "from Cyberella Corps",
    
    // Language toggle
    language: "Language",
    english: "English",
    urdu: "Urdu"
  },
  ur: {
    // Navigation
    home: "ہوم",
    routeSearch: "روٹ تلاش",
    busRoutes: "بس روٹس",
    dashboard: "ڈیش بورڈ",
    admin: "ایڈمن",
    updates: "اپڈیٹس",
    find: "تلاش",
    search: "تلاش",
    feedback: "فیڈبیک",
    
    // Home page
    appTitle: "بس کنیکٹ",
    appTagline: "ہماری ہوشمند بس روٹ سفارش سسٹم کے ساتھ اپنے سفر کے لیے بہترین روٹ تلاش کریں۔",
    routeSearchDesc: "اے سے بی تک بہترین روٹ تلاش کریں",
    busRoutesDesc: "بس کے مطابق تفصیلی روٹس دیکھیں",
    favoriteRoutes: "پسندیدہ روٹس",
    recentSearches: "حالیہ تلاش",
    availableBusRoutes: "دستیاب بس روٹس",
    
    // Route search
    from: "سے",
    to: "تک",
    searchRoutes: "روٹس تلاش کریں",
    enterStartLocation: "شروعات کا مقام درج کریں",
    enterDestination: "منزل درج کریں",
    clearSearch: "صاف کریں",
    fare: "کرایہ",
    stop: "اسٹاپ",
    stops: "اسٹاپس",
    noRouteFound: "کوئی روٹ نہیں ملا",
    noRouteFoundDesc: "ہمیں کوئی روٹس نہیں ملے۔ براہ کرم مختلف اسٹاپس کی کوشش کریں یا کسٹمر سروس سے رابطہ کریں۔",
    routesFound: "روٹس ملے از",
    directRoute: "براہ راست روٹ",
    connectionRoute: "کنکشن روٹ",
    bus: "بس",
    buses: "بسیں",
    transfer: "ٹرانسفر",
    transfers: "ٹرانسفرز",
    boardHere: "یہاں بورڈ کریں",
    transferAndBoard: "ٹرانسفر کریں اور یہاں بورڈ کریں",
    intermediateStop: "درمیانی اسٹاپ",
    intermediateStops: "درمیانی اسٹاپس",
    getOffAndTransfer: "اتریں اور اگلی بس پر ٹرانسفر کریں",
    arriveAtDestination: "منزل پر پہنچ گئے",
    transferRequired: "ٹرانسفر ضروری ہے",
    multipleTransfersRequired: "متعدد ٹرانسفرز ضروری ہیں",
    transferMsg: "اس روٹ کے لیے بسیں تبدیل کرنے کی ضرورت ہے۔ ٹرانسفر پوائنٹ پر اترنے اور اگلی بس پر سوار ہونے کو یقینی بنائیں۔",
    shortest: "سب سے مختصر",
    selectRoute: "ایک روٹ منتخب کریں",
    alternativeRoutes: "متبادل روٹس",
    
    // Footer
    copyright: "جملہ حقوق محفوظ ہیں۔",
    madewith: "بنایا گیا",
    by: "سائبریلا کورپس کی طرف سے",
    
    // Language toggle
    language: "زبان",
    english: "انگریزی",
    urdu: "اردو"
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  // Try to get saved language from localStorage, default to English
  const [language, setLanguage] = useState<Language>(() => {
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage === 'ur' ? 'ur' : 'en') as Language;
  });

  // Update localStorage when language changes
  useEffect(() => {
    localStorage.setItem('language', language);
    // Update html lang attribute for accessibility
    document.documentElement.lang = language;
    // Add text direction for Urdu
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
    
    // Add a CSS class to the body for RTL styling
    if (language === 'ur') {
      document.body.classList.add('urdu-lang');
    } else {
      document.body.classList.remove('urdu-lang');
    }
  }, [language]);

  // Translation function
  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook to use language context
export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
