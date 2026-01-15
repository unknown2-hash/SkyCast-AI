
import React, { useState, useEffect } from 'react';
import { WeatherData, Language } from '../types';
import { translations } from '../App';

interface WeatherCardProps {
  data: WeatherData;
  theme: 'dark' | 'light';
  unit: 'C' | 'F';
  lang: Language;
}

const WeatherIcon = ({ type, className = "w-6 h-6" }: { type: string, className?: string }) => {
  const iconType = (type || 'clear').toLowerCase();
  if (iconType.includes('clear') || iconType.includes('sun')) return <span className={className}>☀️</span>;
  if (iconType.includes('rain') || iconType.includes('showers')) return <span className={className}>🌧️</span>;
  if (iconType.includes('storm') || iconType.includes('thunder')) return <span className={className}>⛈️</span>;
  if (iconType.includes('snow')) return <span className={className}>❄️</span>;
  if (iconType.includes('cloud') || iconType.includes('overcast')) return <span className={className}>☁️</span>;
  return <span className={className}>🌤️</span>;
};

const DetailModal = ({ isOpen, onClose, title, content, theme, lang }: any) => {
  if (!isOpen) return null;
  const t = translations[lang as Language];
  const isDark = theme === 'dark';
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose}></div>
      <div className={`relative w-full max-w-xl rounded-[3rem] p-8 border shadow-2xl transition-all scale-100 animate-in zoom-in duration-300 ${isDark ? 'glass border-white/20 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500 flex items-center justify-center text-white text-xl shadow-lg">📋</div>
            <div>
              <h3 className="text-2xl font-black uppercase tracking-tighter leading-tight">{title}</h3>
              <p className="text-[10px] font-black opacity-40 uppercase tracking-widest">{t.details}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className={`p-8 rounded-[2rem] border ${isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
          <p className="text-xl font-medium leading-relaxed italic">
            {content}
          </p>
        </div>
        <div className="mt-8 flex justify-end">
           <button onClick={onClose} className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-lg">OK</button>
        </div>
      </div>
    </div>
  );
};

const WeatherCard: React.FC<WeatherCardProps> = ({ data, theme, unit, lang }) => {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayTemp, setDisplayTemp] = useState(data.currentTemp || '--');
  const [selectedDetail, setSelectedDetail] = useState<{ title: string; content: string } | null>(null);
  const t = translations[lang];

  const isDark = theme === 'dark';
  const glassClass = isDark ? 'glass border-white/10' : 'bg-white border-slate-100 shadow-xl';
  const smallGlass = isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100';

  const convertTemp = (tempStr: string | undefined, toUnit: 'C' | 'F'): string => {
    if (!tempStr) return '--';
    const num = parseInt(tempStr);
    if (isNaN(num)) return tempStr;
    if (toUnit === 'F' && !tempStr.includes('F')) return `${Math.round((num * 9/5) + 32)}°F`;
    if (toUnit === 'C' && tempStr.includes('F')) return `${Math.round((num - 32) * 5/9)}°C`;
    return tempStr;
  };

  useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => {
      setDisplayTemp(convertTemp(data.currentTemp, unit));
      setIsTransitioning(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [unit, data.currentTemp]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full pb-10">
      <DetailModal 
        isOpen={!!selectedDetail} 
        onClose={() => setSelectedDetail(null)} 
        title={selectedDetail?.title} 
        content={selectedDetail?.content} 
        theme={theme} 
        lang={lang} 
      />

      {/* Main Stats Card */}
      <div className={`md:col-span-8 rounded-[2.5rem] p-8 md:p-10 flex flex-col justify-between min-h-[440px] relative overflow-hidden ${glassClass}`}>
        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start gap-6">
          <div className="max-w-full lg:max-w-[65%]">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border border-white/10 opacity-60">{t.location}</span>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span><span className="text-[7px] font-black text-green-500 uppercase tracking-tighter">LIVE</span></div>
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter leading-[0.9] uppercase">{data.location}</h2>
            <p className="text-lg md:text-xl font-bold opacity-50 mt-3">{data.conditionText}</p>
          </div>
          <div className="text-left lg:text-right shrink-0">
             <p className="text-[9px] font-black opacity-30 uppercase tracking-widest mb-1">{t.feels}</p>
             <div className={isTransitioning ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0 transition-all duration-500'}>
                <p className="text-2xl md:text-4xl font-black tracking-tighter text-blue-500">{convertTemp(data.feelsLike, unit)}</p>
             </div>
          </div>
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-end justify-between mt-10 gap-8">
          <div className={`text-8xl md:text-[9.5rem] font-black leading-[0.75] tracking-tighter tabular-nums flex items-start ${isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100 transition-all duration-500'}`}>
            {(displayTemp || '').replace(/[°CF]/g, '')}<span className="text-4xl md:text-6xl mt-4 text-blue-500">°{unit}</span>
          </div>
          <div className="flex flex-row sm:flex-col gap-8 sm:gap-6">
            <div className="sm:text-right">
              <p className="text-[8px] font-black opacity-30 uppercase tracking-widest mb-1">{t.aqi}</p>
              <p className="text-lg font-black text-blue-500">{data.aqi}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[8px] font-black opacity-30 uppercase tracking-widest mb-1">{t.precip}</p>
              <p className="text-lg font-black text-blue-500">{data.precipChance}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="md:col-span-4 grid grid-cols-1 gap-4">
        <div className={`rounded-[2rem] p-6 border ${glassClass}`}>
          <div className="flex items-center justify-between"><p className="text-[8px] font-black uppercase tracking-widest opacity-40">{t.humidity}</p>💧</div>
          <p className="text-5xl font-black tracking-tighter tabular-nums mt-4">{data.humidity}</p>
        </div>
        <div className={`rounded-[2rem] p-6 border ${glassClass}`}>
          <div className="flex items-center justify-between"><p className="text-[8px] font-black uppercase tracking-widest opacity-40">{t.wind}</p>🌬️</div>
          <p className="text-4xl font-black mt-4 tracking-tighter uppercase">{data.windSpeed}</p>
        </div>
      </div>

      {/* 24-Hour Hourly Forecast (Scrollable) */}
      <div className={`md:col-span-12 rounded-[2.5rem] p-8 border ${glassClass}`}>
        <h3 className="text-[9px] font-black uppercase tracking-[0.4em] opacity-40 mb-8">{t.hourly.replace('6г', '24г')}</h3>
        <div className="flex overflow-x-auto gap-4 pb-6 custom-scrollbar touch-pan-x">
          <style>{`
            .custom-scrollbar::-webkit-scrollbar { height: 8px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.05); border-radius: 10px; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(59, 130, 246, 0.6); border-radius: 10px; border: 2px solid transparent; background-clip: content-box; }
          `}</style>
          {data.hourlyForecast.map((h, i) => (
            <button 
              key={i} 
              onClick={() => setSelectedDetail({ title: h.time, content: `${convertTemp(h.temp, unit)} • ${h.details || 'Дані оновлюються...'}` })}
              className={`flex-shrink-0 min-w-[130px] p-6 rounded-3xl border text-center transition-all hover:border-blue-500 hover:bg-blue-500/10 active:scale-95 group ${smallGlass}`}
            >
              <p className="text-[10px] font-black opacity-30 mb-4 group-hover:opacity-100">{h.time}</p>
              <div className="text-3xl mb-4 h-12 flex items-center justify-center transform group-hover:scale-125 transition-transform duration-300">
                <WeatherIcon type={h.icon} className="text-4xl" />
              </div>
              <p className="text-2xl font-black tracking-tighter">{convertTemp(h.temp, unit).replace(/[°CF]/g, '')}°</p>
            </button>
          ))}
        </div>
      </div>

      {/* 5-Day Extended Forecast */}
      <div className={`md:col-span-12 rounded-[2.5rem] p-8 border ${glassClass}`}>
        <h3 className="text-[9px] font-black uppercase tracking-[0.4em] opacity-40 mb-10">{t.extended.replace('3 дні', '5 днів')}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {data.forecast.map((f, i) => (
            <button 
              key={i} 
              onClick={() => setSelectedDetail({ title: f.day, content: `${convertTemp(f.temp, unit)} • ${f.details || 'Детальний прогноз формується...'}` })}
              className={`flex flex-col items-center justify-center p-6 rounded-[2rem] border text-center transition-all hover:border-blue-500 hover:bg-blue-500/10 active:scale-95 group ${smallGlass}`}
            >
              <span className="font-black text-[10px] mb-3 uppercase opacity-60 group-hover:opacity-100">{f.day}</span>
              <div className="mb-4 text-2xl transform group-hover:scale-125 transition-transform duration-300"><WeatherIcon type={f.cond} /></div>
              <span className="text-3xl font-black tracking-tighter text-blue-500">{convertTemp(f.temp, unit).replace(/[°CF]/g, '')}°</span>
            </button>
          ))}
        </div>
      </div>

      {/* AI Advisor Panel */}
      <div className={`md:col-span-12 rounded-[2.5rem] p-8 border ${glassClass}`}>
        <div className="flex flex-col md:flex-row gap-10">
          <div className="md:w-1/3">
             <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">🤖</div>
                <h3 className="text-xs font-black uppercase tracking-[0.2em]">{t.advisor}</h3>
             </div>
             <p className="text-xl font-bold italic opacity-80 leading-relaxed">"{data.aiSummary}"</p>
          </div>
          <div className="md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className={`p-8 rounded-[2rem] border ${smallGlass}`}>
              <p className="text-[9px] font-black uppercase opacity-40 mb-4">{t.clothing}</p>
              <p className="text-[15px] font-bold leading-relaxed">{data.aiRecommendations.clothing}</p>
            </div>
            <div className={`p-8 rounded-[2rem] border ${smallGlass}`}>
              <p className="text-[9px] font-black uppercase opacity-40 mb-4">{t.activities}</p>
              <p className="text-[15px] font-bold leading-relaxed">{data.aiRecommendations.activities}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sources Panel */}
      {data.sources && data.sources.length > 0 && (
        <div className={`md:col-span-12 rounded-[2.5rem] p-8 border ${glassClass}`}>
          <h3 className="text-[9px] font-black uppercase tracking-[0.4em] opacity-40 mb-6">{t.sources}</h3>
          <div className="flex flex-wrap gap-3">
            {data.sources.map((source, i) => (
              <a 
                key={i} 
                href={source.uri} 
                target="_blank" 
                rel="noopener noreferrer"
                className={`px-5 py-2.5 rounded-xl border text-[10px] font-bold transition-all hover:bg-blue-500 hover:text-white hover:border-blue-500 active:scale-95 ${smallGlass}`}
              >
                {source.title}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WeatherCard;
