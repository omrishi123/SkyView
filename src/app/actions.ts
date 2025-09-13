'use server';

import { getWeatherData } from '@/lib/weather-data';
import type { Location } from '@/types/weather';

export async function getWeatherDataAction(location: Location) {
  try {
    const weatherData = await getWeatherData(location);
    return { weatherData };
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: 'An unknown error occurred.' };
  }
}