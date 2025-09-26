
import React, { useRef, useEffect } from 'react';
import { translations } from '../translations';
import PillIcon from './icons/PillIcon';
import DrugInfoCard, { DrugInfo } from './DrugInfoCard';
import type { Message, UserMessage } from '../App';

// Inlined UserIcon SVG component
const UserIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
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
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);


interface ResponseDisplayProps {
  history: Message[];
  isLoading: boolean;
  error: string | null;
  language: 'en' | 'ar';
}

const LoadingBubble: React.FC = () => (
  <div className="flex items-start gap-3 max-w-4xl mx-auto">
    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
      <PillIcon className="h-6 w-6 text-slate-500" />
    </div>
    <div className="bg-white dark:bg-slate-800 rounded-lg p-3 max-w-2xl shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="space-y-2 animate-pulse">
            <div className="h-3 bg-slate-300 dark:bg-slate-600 rounded w-32"></div>
            <div className="h-3 bg-slate-300 dark:bg-slate-600 rounded w-48"></div>
        </div>
    </div>
  </div>
);

const parseDrugInfo = (content: string): DrugInfo | null => {
  const match = content.match(/```json\s*([\s\S]*?)\s*```/);
  if (!match || !match[1]) {
    return null;
  }

  try {
    const data = JSON.parse(match[1]);
    // Basic validation to ensure it's a drug info object
    if (
      data.drugName &&
      data.dosage &&
      data.mechanismOfAction &&
      data.indications &&
      data.contraindications &&
      data.sideEffects &&
      data.drugInteractions
    ) {
      return data as DrugInfo;
    }
  } catch (error) {
    console.error("Failed to parse drug info JSON:", error);
  }

  return null;
};

const ResponseDisplay: React.FC<ResponseDisplayProps> = ({ history, isLoading, error, language }) => {
    const endOfMessagesRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(() => {
        scrollToBottom()
    }, [history, isLoading]);

  return (
    <div className="space-y-8">
        {history.map((msg, index) => {
           if (msg.role === 'model') {
                const drugInfo = parseDrugInfo(msg.content);
                return (
                    <div key={index} className="flex items-start gap-3 max-w-4xl mx-auto">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                            <PillIcon className="h-6 w-6 text-slate-500" />
                        </div>
                        {drugInfo ? (
                             <DrugInfoCard data={drugInfo} language={language} />
                        ) : (
                             <div className="bg-white dark:bg-slate-800 rounded-lg p-4 max-w-2xl shadow-sm border border-slate-200 dark:border-slate-700 whitespace-pre-wrap text-slate-800 dark:text-slate-100">
                                {msg.content}
                            </div>
                        )}
                    </div>
                )
           }

           if (msg.role === 'user') {
                const userMsg = msg as UserMessage;
                return (
                    <div key={index} className="flex items-start gap-3 justify-end max-w-4xl mx-auto">
                        <div className="bg-blue-600 text-white rounded-lg p-4 max-w-2xl shadow-sm">
                            {userMsg.image && (
                                <img src={userMsg.image} alt="User upload" className="rounded-md mb-2 max-h-48" />
                            )}
                           <p className="whitespace-pre-wrap">{userMsg.text}</p>
                        </div>
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                            <UserIcon className="h-6 w-6 text-slate-500" />
                        </div>
                    </div>
                )
           }
           return null;
        })}

        {isLoading && <LoadingBubble />}

        {error && (
          <div className="max-w-4xl mx-auto rounded-lg p-4 bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-700">
            <p className="font-bold">An error occurred:</p>
            <p>{error}</p>
          </div>
        )}

        <div ref={endOfMessagesRef} />
    </div>
  );
};

export default ResponseDisplay;
