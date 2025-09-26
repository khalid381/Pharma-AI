import React from 'react';
import { translations } from '../translations';

export interface DrugInfo {
  drugName: string;
  dosage: string;
  mechanismOfAction: string;
  indications: string;
  contraindications: string;
  sideEffects: string;
  drugInteractions: string;
}

interface DrugInfoCardProps {
  data: DrugInfo;
  language: 'en' | 'ar';
}

const DrugInfoCard: React.FC<DrugInfoCardProps> = ({ data, language }) => {
  const labels = translations[language].drugInfoLabels;
  const sections: (keyof Omit<DrugInfo, 'drugName'>)[] = [
    'dosage',
    'mechanismOfAction',
    'indications',
    'contraindications',
    'sideEffects',
    'drugInteractions',
  ];

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg p-4 max-w-2xl w-full text-slate-800 dark:text-slate-100 shadow-sm border border-slate-200 dark:border-slate-700">
      <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white border-b border-slate-300 dark:border-slate-600 pb-2">
        {data.drugName}
      </h3>
      <dl className="space-y-3">
        {sections.map(key => (
          <div key={key}>
            <dt className="font-semibold text-slate-600 dark:text-slate-300">{labels[key]}</dt>
            <dd className="mt-1 whitespace-pre-wrap">{data[key]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default DrugInfoCard;
