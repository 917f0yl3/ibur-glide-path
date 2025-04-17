
import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Languages } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface LanguageToggleProps {
  variant?: 'default' | 'minimal';
}

const LanguageToggle: React.FC<LanguageToggleProps> = ({ variant = 'default' }) => {
  const { language, setLanguage, t } = useLanguage();
  
  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ur' : 'en');
  };
  
  if (variant === 'minimal') {
    return (
      <button 
        onClick={toggleLanguage} 
        className="p-2 rounded-full text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        aria-label={t('language')}
      >
        <Languages className="h-5 w-5" />
      </button>
    );
  }
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center justify-center gap-1 px-3 py-2 text-sm font-medium rounded-md transition-all duration-300 focus:outline-none hover:bg-gray-100 dark:hover:bg-gray-800">
        <Languages className="h-4 w-4 mr-1" />
        <span>{t('language')}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem 
          onClick={() => setLanguage('en')}
          className={language === 'en' ? 'bg-bus-light/20 font-medium' : ''}
        >
          {t('english')}
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => setLanguage('ur')}
          className={language === 'ur' ? 'bg-bus-light/20 font-medium' : ''}
        >
          {t('urdu')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageToggle;
