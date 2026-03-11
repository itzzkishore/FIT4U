import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";

export const maxDuration = 45; // Workouts may take longer to compute

const WORKOUT_PROMPT = `You are a world-class personal trainer an automated workout generation engine. 
Based on the provided user profile, goals, and available equipment, you MUST generate a realistic, effective weekly workout itinerary.

Be extremely specific with exercise names, sets, reps, and rest periods. Ensure the volume and intensity match their exact fitness level (Beginner, Intermediate, Advanced).

If the user represents they have limited equipment (e.g., bodyweight only, or just dumbbells), your exercises MUST ONLY utilize what they have.

Output a highly structured, valid JSON response.`;

export async function POST(req: Request) {
    try {
        const { profile } = await req.json();

        // 1. Convert profile data into a string prompt for Gemini
        const userPrompt = `Generate a workout plan for the following user:
      Name: ${profile.name || "User"}
      Fitness Level: ${profile.fitness_level || "Beginner"}
      Goals: ${profile.goals?.join(", ") || "General Fitness"}
      Days Available: ${profile.workout_days || 3} days per week
      Duration per session: ${profile.workout_duration || 45} minutes
      Available Equipment: ${profile.available_equipment?.join(", ") || "None (Bodyweight)"}
      Injuries/Conditions: ${profile.injuries || "None"}
      `;

        // 2. Generate exactly matching JSON structure using Zod Schema Tooling
        const result = await generateObject({
            model: google("gemini-1.5-pro-latest"),
            system: WORKOUT_PROMPT,
            prompt: userPrompt,
            schema: z.object({
                title: z.string().describe("A motivational name for this overall routine (e.g. 'Advanced Hypertrophy Split')"),
                duration: z.string().describe("How long this plan should be followed before switching (e.g. '4 Weeks')"),
                daysPerWeek: z.number().describe("Exactly matching the user's available days"),
                days: z.array(
                    z.object({
                        day: z.number().describe("Day number (e.g., 1, 2, 3)"),
                        name: z.string().describe("Focus of the day (e.g. 'Upper Body Power', 'Active Recovery')"),
                        focus: z.string().describe("Targeted muscle groups or goal"),
                        duration: z.string().describe("Estimated completion time (e.g., '60 min')"),
                        exercises: z.array(
                            z.object({
                                name: z.string().describe("Exact exercise name"),
                                sets: z.number().describe("Number of working sets"),
                                reps: z.string().describe("Rep range (e.g., '8-10')"),
                                rest: z.string().describe("Rest period between sets (e.g., '90 sec')"),
                                notes: z.string().describe("Important form cues or intensity notes")
                            })
                        ).describe("Array of exercises. Can be empty IF it is a strictly scheduled rest day.")
                    })
                ).describe("An array where each item is a day in the training week.")
            }),
            temperature: 0.2, // Low temperature for highly deterministic JSON structures
        });

        // 3. Return the exact JSON structure to the frontend
        return Response.json(result.object);

    } catch (error) {
        console.error("Workout Generation API Error:", error);
        return Response.json(
            { error: "Failed to generate workout plan." },
            { status: 500 }
        );
    }
}
