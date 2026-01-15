
export type Language = 'uk' | 'en' | 'pl' | 'de';

export interface WeatherData {
  location: string;
  currentTemp: string;
  feelsLike: string;
  condition: 'clear' | 'cloudy' | 'rain' | 'snow' | 'storm' | 'default';
  conditionText: string;
  humidity: string;
  windSpeed: string;
  uvIndex: string;
  visibility: string;
  pressure: string;
  aqi: string;
  precipChance: string;
  sunrise: string;
  sunset: string;
  hourlyForecast: Array<{ 
    time: string; 
    temp: string; 
    icon: string;
    details: string; 
  }>;
  forecast: Array<{ 
    day: string; 
    temp: string; 
    cond: string;
    details: string;
  }>;
  aiSummary: string;
  aiRecommendations: {
    clothing: string;
    activities: string;
    warning?: string;
  };
  sources: Array<{
    title: string;
    uri: string;
  }>;
}
