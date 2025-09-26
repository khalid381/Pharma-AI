import React, { useRef, useEffect } from 'react';
import { translations } from '../translations';
import PaperclipIcon from './icons/PaperclipIcon';
import XIcon from './icons/XIcon';

// Inlined SendIcon
const SendIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </svg>
);


interface QueryInputProps {
  query: string;
  setQuery: (query: string) => void;
  image: File | null;
  setImage: (image: File | null) => void;
  onSubmit: () => void;
  isLoading: boolean;
  language: 'en' | 'ar';
}

const QueryInput: React.FC<QueryInputProps> = ({ query, setQuery, image, setImage, onSubmit, isLoading, language }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto'; // Reset height to recalculate
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = `${scrollHeight}px`;
    }
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() || image) {
        onSubmit();
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (query.trim() || image) {
            onSubmit();
        }
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const removeImage = () => {
    setImage(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-2">
       {image && (
        <div className="p-2">
            <div className="relative inline-block">
                <img src={URL.createObjectURL(image)} alt="Preview" className="h-20 w-20 rounded-lg object-cover" />
                <button 
                    onClick={removeImage}
                    className="absolute -top-2 -right-2 rtl:-left-2 rtl:right-auto bg-slate-700 dark:bg-slate-900 text-white rounded-full h-6 w-6 flex items-center justify-center hover:bg-slate-900 dark:hover:bg-slate-700 transition-colors"
                    aria-label={translations[language].removeImage}
                >
                    <XIcon className="h-4 w-4" />
                </button>
            </div>
        </div>
       )}
      <form onSubmit={handleSubmit} className="relative flex items-start">
        <button
            type="button"
            onClick={handleAttachClick}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-50"
            disabled={isLoading}
            aria-label={translations[language].uploadImage}
        >
            <PaperclipIcon className="h-6 w-6 mt-1.5" />
        </button>
        <input 
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
        />
        <textarea
          id="query"
          ref={textareaRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={translations[language].chatPlaceholder}
          className="flex-1 py-2.5 px-2 bg-transparent border-none focus:ring-0 resize-none max-h-48 text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 disabled:opacity-50 overflow-y-auto"
          disabled={isLoading}
          rows={1}
          aria-label={translations[language].sendMessagePrompt}
        />
        <button
          type="submit"
          disabled={isLoading || (!query.trim() && !image)}
          className="flex items-center justify-center h-10 w-10 text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors duration-200 shrink-0 self-end"
          aria-label={translations[language].sendButton}
        >
          {isLoading ? (
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <SendIcon className="h-5 w-5" />
          )}
        </button>
      </form>
    </div>
  );
};

export default QueryInput;