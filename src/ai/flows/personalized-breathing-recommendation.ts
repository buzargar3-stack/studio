'use server';

/**
 * @fileOverview A personalized breathing recommendation AI agent.
 *
 * - getPersonalizedRecommendation - A function that provides personalized breathing recommendations.
 * - PersonalizedRecommendationInput - The input type for the getPersonalizedRecommendation function.
 * - PersonalizedRecommendationOutput - The return type for the getPersonalizedRecommendation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedRecommendationInputSchema = z.object({
  stressLevel: z
    .string()
    .describe('The user provided current stress level (low, medium, high).'),
  availableTime: z
    .string()
    .describe('The time the user has available for the session (short, medium, long).'),
  preferredBreathingType: z
    .string()
    .describe(
      'The users preferred breathing type (calming, energizing, balancing).' + 'balancing'
    ),
});
export type PersonalizedRecommendationInput = z.infer<
  typeof PersonalizedRecommendationInputSchema
>;

const PersonalizedRecommendationOutputSchema = z.object({
  breathingMode: z
    .string()
    .describe('Recommended breathing mode (4-7-8, Box Breathing, Equal Breathing).'),
  sessionDuration: z
    .string()
    .describe('Recommended session duration in minutes (1-10).'),
  reason: z.string().describe('Explanation of why the recommendation was made.'),
});
export type PersonalizedRecommendationOutput = z.infer<
  typeof PersonalizedRecommendationOutputSchema
>;

export async function getPersonalizedRecommendation(
  input: PersonalizedRecommendationInput
): Promise<PersonalizedRecommendationOutput> {
  return personalizedBreathingRecommendationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedBreathingRecommendationPrompt',
  input: {schema: PersonalizedRecommendationInputSchema},
  output: {schema: PersonalizedRecommendationOutputSchema},
  prompt: `You are an AI assistant specialized in providing personalized breathing exercise recommendations.

  Based on the user's stress level ({{{stressLevel}}}), available time ({{{availableTime}}}), and preferred breathing type ({{{preferredBreathingType}}}), recommend a specific breathing mode (4-7-8 Breathing, Box Breathing, or Equal Breathing) and session duration (1-10 minutes).
  Explain the reasoning behind your recommendation.

  Consider the following:
  - 4-7-8 Breathing is best for calming and relaxation, suitable for high stress levels and longer sessions.
  - Box Breathing is good for balancing and focus, appropriate for medium stress levels and medium session times.
  - Equal Breathing is simple and can be energizing or balancing, suitable for low stress levels and shorter sessions.
  - Adjust session duration based on available time; short, medium, and long correspond to shorter, medium, and longer durations respectively.

  Output:
  - breathingMode: Recommended breathing mode (4-7-8, Box Breathing, Equal Breathing).
  - sessionDuration: Recommended session duration in minutes (1-10).
  - reason: Explanation of why the recommendation was made.
  `,
});

const personalizedBreathingRecommendationFlow = ai.defineFlow(
  {
    name: 'personalizedBreathingRecommendationFlow',
    inputSchema: PersonalizedRecommendationInputSchema,
    outputSchema: PersonalizedRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
