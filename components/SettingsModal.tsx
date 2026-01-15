
import React from 'react';
import { Language } from '../types';
import { translations } from '../App';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  unit: 'C' | 'F';
  setUnit: (u: 'C' | 'F') => void;
  theme: 'dark' | 'light';
  setTheme: (t: 'dark' | 'light') => void;
  lang: Language;
  setLang: (l: Language) => void;
  isSoundEnabled: boolean;
  setIsSoundEnabled: (v: boolean) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, onClose, unit, setUnit, theme, setTheme, lang, setLang, isSoundEnabled, setIsSoundEnabled
}) => {
  if (!isOpen) return null;
  const t = translations[lang];

  const languages: Array<{ code: Language; name: string }> = [
    { code: 'uk', name: '🇺🇦 UA' },
    { code: 'en', name: '🇺🇸 EN' },
    { code: 'pl', name: '🇵🇱 PL' },
    { code: 'de', name: '🇩🇪 DE' }
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose}></div>
      <div className={`relative w-full max-w-md rounded-[2.5rem] p-8 border shadow-2xl transition-all ${
        theme === 'light' ? 'bg-white border-slate-200 text-slate-900' : 'glass border-white/10 text-white'
      }`}>
        <div className="flex justify-between items-center mb-8">
          <div><h2 className="text-xl font-black uppercase tracking-tighter">{t.settings}</h2><p className="text-[8px] font-black opacity-30 tracking-[0.3em] uppercase">Control v2.8</p></div>
          <button onClick={onClose} className="p-2 hover:rotate-90 transition-transform">✕</button>
        </div>

        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase opacity-60">{t.sounds}</span>
            <button onClick={() => setIsSoundEnabled(!isSoundEnabled)} className={`relative w-12 h-6 rounded-full transition-all ${isSoundEnabled ? 'bg-blue-500' : 'bg-slate-300'}`}>
              <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-all ${isSoundEnabled ? 'translate-x-6' : ''}`}></div>
            </button>
          </div>

          <div className="space-y-3">
            <span className="text-xs font-black uppercase opacity-60">{t.lang}</span>
            <div className="grid grid-cols-2 gap-2">
              {languages.map((l) => (
                <button 
                  key={l.code} 
                  onClick={() => setLang(l.code)}
                  className={`p-3 rounded-xl border text-[10px] font-black transition-all ${lang === l.code ? 'bg-blue-500 border-blue-500 text-white shadow-lg' : 'bg-white/5 border-white/10 opacity-60'}`}
                >
                  {l.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase opacity-60">{t.units}</span>
            <div className="flex gap-1 p-1 bg-white/5 rounded-xl border border-white/10">
              {['C', 'F'].map((u) => (
                <button key={u} onClick={() => setUnit(u as any)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${unit === u ? 'bg-blue-500 text-white' : 'opacity-40'}`}>{u}°</button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase opacity-60">{t.theme}</span>
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className={`px-4 py-1.5 rounded-xl border text-[10px] font-black uppercase ${theme === 'light' ? 'bg-blue-500 text-white' : 'glass'}`}>{theme}</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
