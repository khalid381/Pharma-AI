
import React, { useState, useEffect, useCallback } from 'react';
import { Chat } from '@google/genai';
import Sidebar from './components/Sidebar';
import ResponseDisplay from './components/ResponseDisplay';
import QueryInput from './components/QueryInput';
import { createChatSession } from './services/geminiService';
import { translations } from './translations';
import PillIcon from './components/icons/PillIcon';
import MenuIcon from './components/icons/MenuIcon';

export interface MessagePart {
  type: 'text';
  content: string;
}

export interface ImagePart {
  type: 'image';
  url: string;
}

export interface UserMessage {
  role: 'user';
  text: string;
  image?: string; // Changed to store base64 data URL
}

export interface ModelMessage {
  role: 'model';
  content: string;
}

export type Message = UserMessage | ModelMessage;


const App: React.FC = () => {
  const [language, setLanguage] = useState<'en' | 'ar'>(() => {
    return (localStorage.getItem('chatLanguage') as 'en' | 'ar') || 'en';
  });
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [query, setQuery] = useState<string>('');
  const [image, setImage] = useState<File | null>(null);
  const [chatHistory, setChatHistory] = useState<Message[]>(() => {
    const savedHistory = localStorage.getItem('chatHistory');
    return savedHistory ? JSON.parse(savedHistory) : [];
  });
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Save history and language to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
      localStorage.setItem('chatLanguage', language);
    } catch (e) {
      console.error("Failed to save to localStorage", e);
      setError("Could not save chat history. Your browser might be in private mode or storage is full.");
    }
  }, [chatHistory, language]);

  // Initialize or re-initialize chat session when language changes
  useEffect(() => {
    try {
      setError(null);
      const session = createChatSession(language, chatHistory);
      setChatSession(session);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to initialize chat session.';
      setError(message);
      console.error(err);
    }
  }, [language]);


  const startNewChat = useCallback(() => {
    try {
      setError(null);
      setChatHistory([]);
      setQuery('');
      setImage(null);
      localStorage.removeItem('chatHistory');
      const session = createChatSession(language, []);
      setChatSession(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize chat session.');
      console.error(err);
    }
  }, [language]);

  useEffect(() => {
    const applyTheme = () => {
      const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (theme === 'dark' || (theme === 'system' && isSystemDark)) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', applyTheme);
    applyTheme();

    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [theme]);

  const fileToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

  const handleQuerySubmit = async () => {
    if ((!query.trim() && !image) || isLoading || !chatSession) return;

    setIsLoading(true);
    setError(null);

    const currentQuery = query;
    const currentImage = image;
    
    let imageUrlForUi: string | undefined;
    if (currentImage) {
        try {
            imageUrlForUi = await fileToDataUrl(currentImage);
        } catch(e) {
            setError("Could not read image file.");
            setIsLoading(false);
            return;
        }
    }

    const userMessage: UserMessage = {
      role: 'user',
      text: currentQuery,
      image: imageUrlForUi,
    };
    setChatHistory(prev => [...prev, userMessage]);

    setQuery('');
    setImage(null);

    try {
      let response;
      if (currentImage && imageUrlForUi) {
        const base64Image = imageUrlForUi.split(',')[1];
        const imagePart = {
          inlineData: {
            mimeType: currentImage.type,
            data: base64Image,
          },
        };
        const textPart = { text: currentQuery };
        const contents = { parts: [textPart, imagePart] };
        response = await chatSession.sendMessage({ contents });

      } else {
        response = await chatSession.sendMessage({ message: currentQuery });
      }

      const modelMessage: ModelMessage = { role: 'model', content: response.text };
      setChatHistory(prev => [...prev, modelMessage]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
       // Add the user's message back to the input if sending failed
      setQuery(currentQuery);
      setImage(currentImage);
      setChatHistory(prev => prev.slice(0, -1)); // Remove the optimistic user message
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans flex">
      <Sidebar
        language={language}
        onLanguageChange={setLanguage}
        theme={theme}
        onThemeChange={setTheme}
        onNewChat={startNewChat}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-2 border-b border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2">
                <MenuIcon className="h-6 w-6" />
            </button>
            <h1 className="text-lg font-semibold">{translations[language].appTitle}</h1>
            <div className="w-8"></div> {/* Spacer */}
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            {chatHistory.length > 0 ? (
                 <ResponseDisplay
                    history={chatHistory}
                    isLoading={isLoading}
                    error={error}
                    language={language}
                />
            ) : (
                 <div className="flex flex-col items-center justify-center h-full text-center">
                    <div className="w-16 h-16 bg-blue-500/20 dark:bg-blue-500/30 rounded-full flex items-center justify-center mb-4">
                        <PillIcon className="w-8 h-8 text-blue-500" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-700 dark:text-slate-200">
                        {translations[language].appTitle} AI
                    </h1>
                 </div>
            )}
        </div>
        <div className="px-4 md:px-6 lg:px-8 pb-4 md:pb-6">
            <div className="max-w-4xl mx-auto">
                <QueryInput
                    query={query}
                    setQuery={setQuery}
                    image={image}
                    setImage={setImage}
                    onSubmit={handleQuerySubmit}
                    isLoading={isLoading}
                    language={language}
                />
                 <footer className="text-center mt-4 text-xs text-slate-500 dark:text-slate-400">
                    <p>{translations[language].footerDisclaimer}</p>
                </footer>
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;
