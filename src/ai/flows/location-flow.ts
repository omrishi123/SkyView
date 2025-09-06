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
  city: z.string().describe('The city name. Use the most common, English name.'),
  country: z.string().describe('The 2-letter ISO 3166-1 alpha-2 country code.'),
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
      prompt: `Given the latitude ${lat} and longitude ${lon}, identify the city and its 2-letter country code.`,
      config: {
        output: {
            schema: GetCityFromCoordsOutputSchema
        }
      }
    });

    const structuredResponse = llmResponse.output;

    if (!structuredResponse) {
        console.error('Error parsing LLM response for location');
        throw new Error('Could not determine location from coordinates.');
    }
    return structuredResponse;
  }
);
