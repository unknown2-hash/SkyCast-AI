
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { fetchWeather } from './services/geminiService';
import { WeatherData, Language } from './types';
import SearchInput from './components/SearchInput';
import WeatherCard from './components/WeatherCard';
import SettingsModal from './components/SettingsModal';

type Theme = 'dark' | 'light';

export const translations = {
  uk: {
    title: 'SkyCast AI',
    station: 'AI Станція',
    placeholder: 'Введіть місто...',
    search: 'ШУКАТИ',
    analyzing: 'Синхронізація...',
    error: 'Помилка',
    retry: 'Повторити',
    humidity: 'Вологість',
    wind: 'Вітер',
    aqi: 'AQI',
    precip: 'Опади',
    feels: 'Відчувається',
    uv: 'УФ',
    visibility: 'Видимість',
    pressure: 'Тиск',
    sun: 'Сонце',
    hourly: 'Прогноз 24г',
    extended: 'Прогноз 5 днів',
    advisor: 'ШІ Порадник',
    clothing: 'Одяг',
    activities: 'Поради',
    warning: 'УВАГА',
    settings: 'Налаштування',
    sounds: 'Звуки',
    units: 'Одиниці',
    theme: 'Тема',
    lang: 'Мова',
    location: 'ЛОКАЦІЯ',
    footer: 'Powered by Gemini 3 Flash',
    details: 'Деталі',
    sources: 'Джерела'
  },
  en: {
    title: 'SkyCast AI',
    station: 'AI Station',
    placeholder: 'Enter city...',
    search: 'SEARCH',
    analyzing: 'Loading...',
    error: 'Error',
    retry: 'Retry',
    humidity: 'Humidity',
    wind: 'Wind',
    aqi: 'AQI',
    precip: 'Precip',
    feels: 'Feels',
    uv: 'UV',
    visibility: 'Vis',
    pressure: 'Pres',
    sun: 'Sun',
    hourly: '24h Forecast',
    extended: '5 Day Forecast',
    advisor: 'AI Advisor',
    clothing: 'Clothing',
    activities: 'Activities',
    warning: 'WARNING',
    settings: 'Settings',
    sounds: 'Sounds',
    units: 'Units',
    theme: 'Theme',
    lang: 'Language',
    location: 'LOCATION',
    footer: 'Powered by Gemini 3 Flash',
    details: 'Details',
    sources: 'Sources'
  }
};

const AnimatedWeatherIcon: React.FC<{ theme: Theme }> = ({ theme }) => {
  const [step, setStep] = useState(0);
  const iconCount = 4;

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % iconCount);
    }, 4000); 
    return () => clearInterval(interval);
  }, []);

  const iconStyle = (index: number) => ({
    opacity: step === index ? 1 : 0,
    transform: `scale(${step === index ? 1.1 : 0.6}) rotate(${step === index ? 0 : -25}deg)`,
    transition: 'all 1s cubic-bezier(0.34, 1.56, 0.64, 1)',
    position: 'absolute' as const,
    inset: 0,
  });

  return (
    <div className={`relative p-2 rounded-2xl border w-12 h-12 flex items-center justify-center ${theme === 'light' ? 'bg-white shadow-sm border-slate-200 text-blue-500' : 'glass border-white/10 text-blue-300'}`}>
      <div style={iconStyle(0)}>
        <svg className="h-full w-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="12" cy="12" r="4" />
          <g className="animate-sun-spin"><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" /></g>
        </svg>
      </div>
      <div style={iconStyle(1)}>
        <svg className="h-full w-full animate-cloud-float" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M17.5 19a3.5 3.5 0 0 0 0-7h-1.5a5 5 0 0 0-9.5-1.5 4 4 0 0 0 1.5 7.5z" />
        </svg>
      </div>
      <div style={iconStyle(2)}>
        <svg className="h-full w-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M17.5 15a3.5 3.5 0 0 0 0-7h-1.5a5 5 0 0 0-9.5-1.5 4 4 0 0 0 1.5 7.5z" opacity="0.6" />
          <circle cx="8" cy="18" r="0.8" fill="currentColor" className="animate-snow-1" />
          <circle cx="12" cy="20" r="0.8" fill="currentColor" className="animate-snow-2" />
          <circle cx="16" cy="18" r="0.8" fill="currentColor" className="animate-snow-3" />
        </svg>
      </div>
      <div style={iconStyle(3)}>
        <svg className="h-full w-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M17.5 15a3.5 3.5 0 0 0 0-7h-1.5a5 5 0 0 0-9.5-1.5 4 4 0 0 0 1.5 7.5z" opacity="0.6" />
          <line x1="8" y1="18" x2="8" y2="21" className="animate-rain-1" />
          <line x1="12" y1="19" x2="12" y2="22" className="animate-rain-2" />
          <line x1="16" y1="18" x2="16" y2="21" className="animate-rain-3" />
        </svg>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [city, setCity] = useState<string>('Київ');
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>('dark');
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [lang, setLang] = useState<Language>('uk');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(false);

  const initialLoadDone = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const t = translations[lang] || translations.en;

  const startAmbientSound = useCallback(() => {
    if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
    
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400; 
    
    const gainNode = ctx.createGain();
    gainNode.gain.value = 0;
    
    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    noise.start();
    
    const cond = weatherData?.condition || 'default';
    const isRainy = cond === 'rain' || cond === 'storm';
    const targetVolume = isRainy ? 0.05 : 0.02; 
    gainNode.gain.setTargetAtTime(targetVolume, ctx.currentTime, 2);
    gainNodeRef.current = gainNode;
  }, [weatherData?.condition]);

  const stopAmbientSound = useCallback(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 1);
    }
  }, []);

  useEffect(() => {
    if (isSoundEnabled) startAmbientSound();
    else stopAmbientSound();
  }, [isSoundEnabled, weatherData?.condition, startAmbientSound, stopAmbientSound]);

  const loadWeather = useCallback(async (searchCity: string, currentLang: Language) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWeather(searchCity, currentLang);
      setWeatherData(data);
    } catch (err: any) {
      setError(err.message || 'Помилка завантаження');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialLoadDone.current) return;
    initialLoadDone.current = true;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => loadWeather(`${pos.coords.latitude}, ${pos.coords.longitude}`, lang),
        () => loadWeather(city, lang),
        { timeout: 5000 }
      );
    } else {
      loadWeather(city, lang);
    }
  }, []);

  const handleSearch = (newCity: string) => {
    setCity(newCity);
    loadWeather(newCity, lang);
  };

  const cond = weatherData?.condition || 'default';
  const bg = theme === 'dark' 
    ? 'from-[#020c1b] via-[#0a192f] to-[#020c1b]'
    : 'from-[#f1f5f9] via-[#e2e8f0] to-[#f1f5f9]';

  return (
    <div className={`min-h-screen relative overflow-hidden bg-gradient-to-br transition-all duration-1000 ${bg} ${cond}-active`}>
      {/* BACKGROUND EFFECTS */}
      <div className="sun-overlay" />
      <div className="clouds-overlay">
        <div className="cloud cloud-1" />
        <div className="cloud cloud-2" />
        <div className="cloud cloud-3" />
      </div>
      <div className="rain-overlay" />
      <div className="snow-overlay" />

      <SettingsModal 
        isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} 
        unit={unit} setUnit={setUnit} theme={theme} setTheme={setTheme}
        lang={lang} setLang={setLang} isSoundEnabled={isSoundEnabled} setIsSoundEnabled={setIsSoundEnabled}
      />

      <div className={`relative z-20 min-h-screen flex flex-col items-center px-4 py-8 ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>
        <header className="w-full max-w-7xl flex flex-col md:flex-row items-center justify-between mb-8 gap-6">
          <div className="flex items-center gap-4 shrink-0">
             <AnimatedWeatherIcon theme={theme} />
             <div>
                <h1 className="text-2xl font-black tracking-tighter uppercase leading-none">{t.title}</h1>
                <p className="text-[8px] font-black opacity-40 uppercase tracking-[0.2em] mt-1">{t.station}</p>
             </div>
          </div>
          <div className="w-full max-w-2xl">
            <SearchInput 
              onSearch={handleSearch} 
              theme={theme} 
              placeholder={t.placeholder} 
              buttonText={isLoading ? '...' : t.search} 
              lang={lang}
            />
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => loadWeather(weatherData?.location || city, lang)} className={`w-12 h-12 flex items-center justify-center rounded-2xl border transition-all ${theme === 'light' ? 'bg-white border-slate-200 shadow-sm' : 'glass border-white/10 hover:bg-white/10'}`}>
              <svg className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth="2.5" strokeLinecap="round"/></svg>
            </button>
            <button onClick={() => setIsSettingsOpen(true)} className={`w-12 h-12 flex items-center justify-center rounded-2xl border transition-all ${theme === 'light' ? 'bg-white border-slate-200 shadow-sm' : 'glass border-white/10 hover:bg-white/10'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" strokeWidth="2.5"/></svg>
            </button>
          </div>
        </header>

        <main className="w-full max-w-7xl flex-1 flex flex-col justify-center">
          {isLoading && !weatherData ? (
            <div className={`flex flex-col items-center justify-center p-20 rounded-[3rem] border ${theme === 'light' ? 'bg-white/40 border-slate-100' : 'glass border-white/5'}`}>
              <div className="w-10 h-10 border-[4px] border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-6" />
              <p className="text-xs font-black opacity-50 uppercase tracking-[0.3em]">{t.analyzing}</p>
            </div>
          ) : weatherData ? (
            <WeatherCard data={weatherData} theme={theme} unit={unit} lang={lang} />
          ) : error && (
            <div className={`p-10 rounded-[2.5rem] text-center border ${theme === 'light' ? 'bg-red-50 border-red-100' : 'glass border-red-500/10'}`}>
              <p className="mb-6 opacity-60 text-[13px]">{error}</p>
              <button onClick={() => loadWeather(city, lang)} className="px-6 py-2 bg-blue-500 text-white rounded-xl font-black text-[10px] tracking-widest uppercase">{t.retry}</button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
