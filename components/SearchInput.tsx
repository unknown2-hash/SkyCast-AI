
import React, { useState, useEffect, useRef } from 'react';
import { fetchCitySuggestions } from '../services/geminiService';
import { Language } from '../types';

interface SearchInputProps {
  onSearch: (city: string) => void;
  disabled?: boolean;
  theme: 'dark' | 'light';
  placeholder: string;
  buttonText: string;
  lang?: Language;
}

const SearchInput: React.FC<SearchInputProps> = ({ onSearch, disabled, theme, placeholder, buttonText, lang = 'uk' }) => {
  const [value, setValue] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (value.trim().length >= 2 && isFocused) {
        setIsLoadingSuggestions(true);
        const results = await fetchCitySuggestions(value, lang as Language);
        setSuggestions(results);
        setIsLoadingSuggestions(false);
      } else {
        setSuggestions([]);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [value, isFocused, lang]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onSearch(value.trim());
      setIsFocused(false);
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (city: string) => {
    setValue(city);
    onSearch(city);
    setSuggestions([]);
    setIsFocused(false);
  };

  return (
    <div ref={containerRef} className="w-full relative group">
      <div className={`absolute -inset-0.5 rounded-2xl blur-lg opacity-0 group-focus-within:opacity-30 transition duration-1000 ${theme === 'light' ? 'bg-blue-500' : 'bg-white'}`}></div>
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          // Поле залишається активним навіть під час завантаження
          placeholder={placeholder}
          className={`w-full px-6 py-4 rounded-2xl text-lg font-bold shadow-lg transition-all border outline-none ${
            theme === 'light' 
            ? 'bg-white border-slate-200 text-slate-900 placeholder-slate-300' 
            : 'glass border-white/10 text-white placeholder-white/20'
          }`}
        />
        <button
          type="submit"
          disabled={disabled}
          className={`absolute right-2 top-2 bottom-2 px-6 rounded-xl font-black text-xs transition-all active:scale-95 shadow-md flex items-center justify-center min-w-[100px] ${
            theme === 'light'
            ? 'bg-blue-500 text-white disabled:bg-blue-300'
            : 'bg-white/10 border border-white/10 text-white hover:bg-white hover:text-black disabled:opacity-50'
          }`}
        >
          {disabled ? (
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          ) : buttonText}
        </button>
      </form>

      {isFocused && (suggestions.length > 0 || isLoadingSuggestions) && (
        <div className={`absolute left-0 right-0 top-full mt-3 rounded-[2rem] border overflow-hidden z-[100] animate-in slide-in-from-top-2 duration-300 shadow-2xl ${
          theme === 'light' ? 'bg-white border-slate-200' : 'glass border-white/10'
        }`}>
          {isLoadingSuggestions && suggestions.length === 0 ? (
            <div className="p-6 text-center opacity-40 text-xs font-black tracking-widest uppercase animate-pulse">
              Пошук варіантів...
            </div>
          ) : (
            <ul className="py-2">
              {suggestions.map((city, index) => (
                <li key={index}>
                  <button
                    onClick={() => handleSuggestionClick(city)}
                    className={`w-full text-left px-6 py-4 text-sm font-bold transition-all flex items-center gap-3 ${
                      theme === 'light' 
                      ? 'hover:bg-slate-50 text-slate-700' 
                      : 'hover:bg-white/10 text-white'
                    }`}
                  >
                    <span className="opacity-40">📍</span>
                    {city}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchInput;
