'use server';
/**
 * @fileOverview A flow for determining location from coordinates.
 *
 * - getCityFromCoords - A function that returns city and country from lat/lon.
 * - GetCityFromCoordsInput - The input type for the getCityFromCoords function.
 * - GetCityFromCoordsOutput - The return type for the getCityFromCoords function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GetCityFromCoordsInputSchema = z.object({
  lat: z.number().describe('The latitude.'),
  lon: z.number().describe('The longitude.'),
});
export type GetCityFromCoordsInput = z.infer<
  typeof GetCityFromCoordsInputSchema
>;

const GetCityFromCoordsOutputSchema = z.object({
  city: z.string().describe('The city name.'),
  country: z.string().describe('The 2-letter country code.'),
});
export type GetCityFromCoordsOutput = z.infer<
  typeof GetCityFromCoordsOutputSchema
>;

export async function getCityFromCoords(
  input: GetCityFromCoordsInput
): Promise<GetCityFromCoordsOutput> {
  return getCityFromCoordsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getCityFromCoordsPrompt',
  input: { schema: GetCityFromCoordsInputSchema },
  output: { schema: GetCityFromCoordsOutputSchema },
  prompt: `Given the following latitude and longitude, identify the city and country.
Latitude: {{{lat}}}
Longitude: {{{lon}}}
Provide the city name and the 2-letter country code.`,
});

const getCityFromCoordsFlow = ai.defineFlow(
  {
    name: 'getCityFromCoordsFlow',
    inputSchema: GetCityFromCoordsInputSchema,
    outputSchema: GetCityFromCoordsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
