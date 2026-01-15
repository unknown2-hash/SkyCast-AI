
import { GoogleGenAI, Type } from "@google/genai";
import { WeatherData, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchCitySuggestions = async (input: string, lang: Language): Promise<string[]> => {
  if (!input || input.trim().length < 2) return [];
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `List 5 cities starting with "${input}" in ${lang}. JSON array of strings only.`,
      config: {
        responseMimeType: "application/json",
      }
    });
    return JSON.parse(response.text.trim());
  } catch (error) {
    return [];
  }
};

export const fetchWeather = async (query: string, lang: Language): Promise<WeatherData> => {
  const langName = lang === 'uk' ? 'українською' : 'English';

  try {
    // Використовуємо flash-модель для максимальної швидкості
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `REAL-TIME WEATHER DATA for "${query}" in ${langName}. Use AccuWeather/Search info. 
      JSON only. MINIMAL TEXT, NO DESCRIPTIONS.
      - forecast: next 5 days.
      - hourlyForecast: next 24 hours.
      - details: max 10 words.`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            location: { type: Type.STRING },
            currentTemp: { type: Type.STRING },
            feelsLike: { type: Type.STRING },
            condition: { type: Type.STRING, description: "one of: clear, cloudy, rain, snow, storm" },
            conditionText: { type: Type.STRING },
            humidity: { type: Type.STRING },
            windSpeed: { type: Type.STRING },
            aqi: { type: Type.STRING },
            precipChance: { type: Type.STRING },
            hourlyForecast: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  temp: { type: Type.STRING },
                  icon: { type: Type.STRING },
                  details: { type: Type.STRING }
                }
              }
            },
            forecast: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  temp: { type: Type.STRING },
                  cond: { type: Type.STRING },
                  details: { type: Type.STRING }
                }
              }
            },
            aiSummary: { type: Type.STRING },
            aiRecommendations: {
              type: Type.OBJECT,
              properties: {
                clothing: { type: Type.STRING },
                activities: { type: Type.STRING }
              }
            }
          },
          required: ["location", "currentTemp", "condition", "hourlyForecast", "forecast"]
        }
      },
    });

    const text = response.text.trim();
    let jsonContent = text;
    if (text.includes('```json')) {
      jsonContent = text.split('```json')[1].split('```')[0].trim();
    } else if (text.includes('```')) {
      jsonContent = text.split('```')[1].split('```')[0].trim();
    }
    
    const result = JSON.parse(jsonContent);
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = groundingChunks
      ?.filter((chunk: any) => chunk.web)
      .map((chunk: any) => ({
        title: chunk.web.title,
        uri: chunk.web.uri
      })) || [];

    return { ...result, sources } as WeatherData;
  } catch (error) {
    console.error("Fetch weather error:", error);
    throw new Error("Помилка завантаження. Спробуйте ще раз.");
  }
};
