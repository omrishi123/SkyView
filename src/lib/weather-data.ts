import type { Location, WeatherData, WeatherCondition, HourlyForecastItem, DailyForecastItem } from '@/types/weather';

const weatherConditions: WeatherCondition[] = ["Clear", "Clouds", "Rain", "Snow", "Thunderstorm", "Drizzle", "Mist"];

// Simple hash function to get a somewhat consistent "random" value from a string
const simpleHash = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

const generateWeatherData = (location: Location): WeatherData => {
  const seed = simpleHash(location.city.toLowerCase());
  const now = new Date();

  // Current Weather
  const currentCondition = weatherConditions[seed % weatherConditions.length];
  const currentTemp = (seed % 30) + 5; // Temp between 5 and 35 C

  const current: WeatherData['current'] = {
    temp: currentTemp,
    feelsLike: currentTemp - (seed % 5),
    tempMin: currentTemp - (seed % 3 + 2),
    tempMax: currentTemp + (seed % 4 + 3),
    pressure: 1012 + (seed % 15 - 7),
    humidity: 40 + (seed % 50),
    visibility: 10000 - (seed % 5000),
    windSpeed: (seed % 15) + 2,
    windDeg: seed % 360,
    condition: currentCondition,
    description: `A ${currentCondition.toLowerCase()} day in ${location.city}`,
    sunrise: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 6, seed % 60, 0).getTime(),
    sunset: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, seed % 60, 0).getTime(),
  };

  // Hourly Forecast
  const hourly: HourlyForecastItem[] = Array.from({ length: 24 }, (_, i) => {
    const hourDate = new Date(now.getTime() + i * 60 * 60 * 1000);
    const hourSeed = simpleHash(`${location.city.toLowerCase()}${i}`);
    
    // Simulate temperature curve
    const hourOfDay = hourDate.getHours();
    let tempVariation = 0;
    if (hourOfDay > 6 && hourOfDay < 15) tempVariation = (hourOfDay-6) * 0.8; // Rises during day
    else if (hourOfDay >= 15 && hourOfDay < 24) tempVariation = (9*0.8) - ((hourOfDay-15)*0.5); // Falls in evening
    else tempVariation = -((hourOfDay+1) * 0.5)

    return {
      time: hourDate.getTime(),
      temp: Math.round(current.tempMin + tempVariation + (hourSeed % 3 - 1)),
      condition: weatherConditions[hourSeed % weatherConditions.length],
    };
  });
  
  // Daily Forecast
  const daily: DailyForecastItem[] = Array.from({ length: 7 }, (_, i) => {
    const dayDate = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
    const daySeed = simpleHash(`${location.city.toLowerCase()}day${i}`);
    const dayTempMax = current.tempMax + (daySeed % 5 - 2);

    return {
      date: dayDate.getTime(),
      tempMin: dayTempMax - (daySeed % 8 + 5),
      tempMax: dayTempMax,
      condition: weatherConditions[daySeed % weatherConditions.length],
      rainProbability: (weatherConditions[daySeed % weatherConditions.length] === 'Rain' || weatherConditions[daySeed % weatherConditions.length] === 'Drizzle' || weatherConditions[daySeed % weatherConditions.length] === 'Thunderstorm') ? (daySeed % 70) + 20 : (daySeed % 20),
    };
  });

  return {
    current,
    hourly,
    daily,
  };
};

// Simulate an API call
export const getWeatherData = (location: Location): Promise<WeatherData> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Simulate a city not being found.
      // In a real app, this would be a 404 from a geocoding API.
      const hash = simpleHash(location.city.toLowerCase());
      if (hash % 10 === 0) { // ~10% chance of "not found"
        reject(new Error(`Location not found: "${location.city}"`));
      } else if (location.city.toLowerCase() === 'error') {
        reject(new Error("Could not find the specified location."));
      } else {
        const data = generateWeatherData(location);
        resolve(data);
      }
    }, 500 + Math.random() * 500); // Simulate network latency
  });
};
