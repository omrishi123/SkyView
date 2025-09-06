'use server';
/**
 * @fileOverview A flow for generating a weather summary and suggestions.
 *
 * - getWeatherSummary - A function that handles generating the summary.
 * - WeatherSummaryInput - The input type for the getWeatherSummary function.
 * - WeatherSummaryOutput - The return type for the getWeatherSummary function.
 */

import { ai } from '@/ai/genkit';
import type { WeatherData } from '@/types/weather';
import { z } from 'genkit';

const WeatherSummaryInputSchema = z.object({
  weatherData: z.any().describe('The weather data object.'),
});
export type WeatherSummaryInput = z.infer<typeof WeatherSummaryInputSchema>;

const WeatherSummaryOutputSchema = z.object({
  summary: z.string().describe('A friendly, conversational summary of the weather. Mention key events like rain or sun, and the general temperature trend for the day.'),
  outfit: z.string().describe('A suggestion for what to wear based on the weather, considering temperature, feels like temp, and conditions like rain or wind.'),
});
export type WeatherSummaryOutput = z.infer<typeof WeatherSummaryOutputSchema>;

export async function getWeatherSummary(input: WeatherData): Promise<WeatherSummaryOutput> {
  // Avoid calling the flow with null/undefined data
  if (!input) {
    return {
      summary: "Could not generate summary.",
      outfit: "Could not generate outfit suggestion."
    };
  }

  const { output } = await weatherSummaryFlow(input);
  return output || {
    summary: "Could not generate summary.",
    outfit: "Could not generate outfit suggestion."
  };
}

const prompt = ai.definePrompt({
  name: 'weatherSummaryPrompt',
  input: { schema: z.any() },
  output: { schema: WeatherSummaryOutputSchema },
  prompt: `You are a friendly and helpful weather assistant.
Based on the following weather data, provide a short, conversational summary and an outfit suggestion.
The summary should be 1-2 sentences.
The outfit suggestion should be a brief recommendation.

Here is the weather data:
- Current temp: {{weatherData.current.temp}}°C (Feels like: {{weatherData.current.feelsLike}}°C)
- Current condition: {{weatherData.current.description}}
- Today's high: {{weatherData.current.tempMax}}°C
- Today's low: {{weatherData.current.tempMin}}°C
- Hourly forecast: {{weatherData.hourly.[0].condition}}, {{weatherData.hourly.[1].condition}}, {{weatherData.hourly.[2].condition}}
- Daily forecast (tomorrow): {{weatherData.daily.[1].condition}} with a high of {{weatherData.daily.[1].tempMax}}°C

Generate the summary and outfit suggestion.`,
});

const weatherSummaryFlow = ai.defineFlow(
  {
    name: 'weatherSummaryFlow',
    inputSchema: z.any(),
    outputSchema: WeatherSummaryOutputSchema,
  },
  async weatherData => {
    const { output } = await prompt({ weatherData });
    return {
        summary: output?.summary || 'AI summary is currently unavailable.',
        outfit: output?.outfit || 'AI outfit suggestion is currently unavailable.',
    };
  }
);
