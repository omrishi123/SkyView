export type WeatherCondition =
  | "Clear"
  | "Clouds"
  | "Rain"
  | "Drizzle"
  | "Thunderstorm"
  | "Snow"
  | "Mist"
  | "Smoke"
  | "Haze"
  | "Dust"
  | "Fog";

export interface Location {
  city: string;
  country: string;
  lat?: number;
  lon?: number;
}

export interface CurrentWeather {
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  pressure: number;
  humidity: number;
  visibility: number;
  windSpeed: number;
  windDeg: number;
  condition: WeatherCondition;
  description: string;
  sunrise: number;
  sunset: number;
}

export interface HourlyForecastItem {
  time: number;
  temp: number;
  condition: WeatherCondition;
}

export interface DailyForecastItem {
  date: number;
  tempMin: number;
  tempMax: number;
  condition: WeatherCondition;
  rainProbability: number;
  humidity: number;
  windSpeed: number;
  pressure: number;
  visibility: number;
}

export interface WeatherData {
  location: Location;
  current: CurrentWeather;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
}
