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

const getCityFromCoordsFlow = ai.defineFlow(
  {
    name: 'getCityFromCoordsFlow',
    inputSchema: GetCityFromCoordsInputSchema,
    outputSchema: GetCityFromCoordsOutputSchema,
  },
  async ({ lat, lon }) => {
    const llmResponse = await ai.generate({
      prompt: `Given the following latitude and longitude, identify the city and country.
Latitude: ${lat}
Longitude: ${lon}
Respond with a JSON object containing "city" and "country" (2-letter code).`,
    });

    try {
      const structuredResponse = JSON.parse(llmResponse.text);
      const parsed = GetCityFromCoordsOutputSchema.parse(structuredResponse);
      return parsed;
    } catch (e) {
      console.error('Error parsing LLM response for location', e);
      throw new Error('Could not determine location from coordinates.');
    }
  }
);
