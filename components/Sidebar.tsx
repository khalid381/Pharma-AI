import React from 'react';
import { translations } from '../translations';
import PillIcon from './icons/PillIcon';
import PlusIcon from './icons/PlusIcon';
import SunIcon from './icons/SunIcon';
import MoonIcon from './icons/MoonIcon';
import MonitorIcon from './icons/MonitorIcon';

interface SidebarProps {
  language: 'en' | 'ar';
  onLanguageChange: (lang: 'en' | 'ar') => void;
  theme: 'light' | 'dark' | 'system';
  onThemeChange: (theme: 'light' | 'dark' | 'system') => void;
  onNewChat: () => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  language,
  onLanguageChange,
  theme,
  onThemeChange,
  onNewChat,
  isOpen,
  setIsOpen,
}) => {
  
  const handleNewChat = () => {
    onNewChat();
    setIsOpen(false);
  };
  
  const handleLanguageChange = () => {
    onLanguageChange(language === 'en' ? 'ar' : 'en');
    setIsOpen(false);
  };

  const handleThemeChange = (selectedTheme: 'light' | 'dark' | 'system') => {
    onThemeChange(selectedTheme);
    setIsOpen(false);
  };
  
  const themeOptions: { name: 'light' | 'dark' | 'system', icon: React.ReactNode }[] = [
    { name: 'light', icon: <SunIcon className="h-5 w-5" /> },
    { name: 'dark', icon: <MoonIcon className="h-5 w-5" /> },
    { name: 'system', icon: <MonitorIcon className="h-5 w-5" /> },
  ];

  const sidebarClasses = `
    w-64 bg-slate-50 dark:bg-slate-800/50 p-4 flex flex-col border-r rtl:border-l rtl:border-r-0 border-slate-200 dark:border-slate-700/50
    fixed inset-y-0 ${language === 'ar' ? 'right-0' : 'left-0'} z-50
    transform transition-transform duration-300 ease-in-out
    md:relative md:translate-x-0 md:inset-auto md:z-auto
    ${isOpen ? 'translate-x-0' : (language === 'ar' ? 'translate-x-full' : '-translate-x-full')}
  `;

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)} 
        />
      )}
      <aside className={sidebarClasses}>
        <div className="flex items-center mb-6">
          <PillIcon className="h-8 w-8 text-blue-500 me-3" />
          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            {translations[language].appTitle}
          </h1>
        </div>

        <button
          onClick={handleNewChat}
          className="flex items-center justify-center w-full px-4 py-2 mb-6 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <PlusIcon className="h-5 w-5 me-2" />
          {translations[language].newChat}
        </button>

        <div className="mt-auto space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-500 dark:text-slate-400 block mb-2">
              {translations[language].theme}
            </label>
            <div className="flex items-center bg-slate-200 dark:bg-slate-700/50 rounded-lg p-1">
              {themeOptions.map(option => (
                <button
                  key={option.name}
                  onClick={() => handleThemeChange(option.name)}
                  className={`flex-1 flex items-center justify-center p-1.5 rounded-md text-sm transition-colors ${
                    theme === option.name
                      ? 'bg-white dark:bg-slate-900 shadow-sm text-slate-800 dark:text-slate-200'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-300/50 dark:hover:bg-slate-600/50'
                  }`}
                  aria-label={`${translations[language][option.name]} theme`}
                >
                  {option.icon}
                  <span className="ms-2">{translations[language][option.name]}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleLanguageChange}
            className="w-full px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-slate-700/50 rounded-md hover:bg-blue-200 dark:hover:bg-slate-700 transition-colors"
            aria-label={`Switch to ${language === 'en' ? 'Arabic' : 'English'}`}
          >
            {translations[language].languageName}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;