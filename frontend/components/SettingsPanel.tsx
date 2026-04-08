'use client';

import { useState } from 'react';
import { TARGET_LANGUAGES } from '@/lib/types';

interface SettingsPanelProps {
  targetLanguage: string;
  onTargetLanguageChange: (v: string) => void;
  sourceLanguage: string;
  onSourceLanguageChange: (v: string) => void;
  customPrompt: string;
  onCustomPromptChange: (v: string) => void;
}

const SOURCE_LANGS = [
  { label: 'זיהוי אוטומטי', value: '' },
  { label: 'עברית',  value: 'he' },
  { label: 'English', value: 'en' },
  { label: 'ערבית',  value: 'ar' },
  { label: 'ספרדית', value: 'es' },
  { label: 'צרפתית', value: 'fr' },
  { label: 'גרמנית', value: 'de' },
  { label: 'פורטוגזית', value: 'pt' },
  { label: 'רוסית',  value: 'ru' },
  { label: 'יפנית',  value: 'ja' },
  { label: 'סינית',  value: 'zh' },
];

const DEFAULT_PROMPT = `אתה מתרגם כתוביות מקצועי. תרגם את שורות הכתוביות הממוספרות לעברית.
שמור על הטון הטבעי, הדיבורי. החזר אך ורק את השורות הממוספרות, ללא טקסט נוסף.`;

export default function SettingsPanel({
  targetLanguage, onTargetLanguageChange,
  sourceLanguage, onSourceLanguageChange,
  customPrompt, onCustomPromptChange,
}: SettingsPanelProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-dark-surface border border-dark-border rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-dark-hover transition-colors"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
          <svg className="w-4 h-4 text-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          הגדרות תרגום
        </div>
        <svg
          className={`w-4 h-4 text-text-secondary transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-5 pb-5 space-y-4 border-t border-dark-border animate-slide-up">
          <div className="grid grid-cols-2 gap-3 pt-4">
            {/* Source Language */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-secondary">שפת המקור</label>
              <select
                value={sourceLanguage}
                onChange={e => onSourceLanguageChange(e.target.value)}
                className="w-full input-base rounded-lg px-3 py-2 text-sm appearance-none cursor-pointer"
              >
                {SOURCE_LANGS.map(l => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </div>

            {/* Target Language */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-secondary">שפת היעד</label>
              <select
                value={targetLanguage}
                onChange={e => onTargetLanguageChange(e.target.value)}
                className="w-full input-base rounded-lg px-3 py-2 text-sm appearance-none cursor-pointer"
              >
                {TARGET_LANGUAGES.map(l => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Custom Prompt */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-secondary flex items-center gap-1.5">
              פרומפט מותאם לתרגום
              <span className="text-text-muted">(אופציונלי)</span>
              <button
                type="button"
                onClick={() => onCustomPromptChange(DEFAULT_PROMPT)}
                className="mr-auto text-accent-purple hover:text-accent-pink text-xs transition-colors"
              >
                ברירת מחדל
              </button>
            </label>
            <textarea
              value={customPrompt}
              onChange={e => onCustomPromptChange(e.target.value)}
              placeholder="הנחה את ה-AI על הטון, ההקשר, או הסגנון הרצוי..."
              rows={3}
              className="w-full input-base rounded-lg px-3 py-2 text-sm resize-none leading-relaxed"
            />
          </div>
        </div>
      )}
    </div>
  );
}
