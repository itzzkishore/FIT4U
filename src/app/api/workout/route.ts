import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";
import { auth } from "@/auth";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase admin client (Server-Only)
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export const maxDuration = 60; // Object generation can take longer than streaming

// Zod schema defining the exact JSON structure we demand from the AI
const WorkoutPlanSchema = z.object({
    planName: z.string().describe("A catchy, motivating name for this routine"),
    estimatedDurationMins: z.number().describe("Total estimated minutes per session"),
    difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
    days: z.array(z.object({
        dayNumber: z.number(),
        focus: z.string().describe("E.g., Upper Body, Leg Day, Active Recovery"),
        warmup: z.array(z.string()).describe("A few quick warmup movements"),
        exercises: z.array(z.object({
            name: z.string(),
            sets: z.number(),
            reps: z.string().describe("E.g., '10-12', 'AMRAP', or '60s'"),
            restSeconds: z.number(),
            notes: z.string().optional().describe("Form cues or substitutions. Keep it short."),
        })),
        cooldown: z.array(z.string()).describe("Cooldown stretches"),
    }))
});

export async function POST(req: Request) {
    try {
        const { requestNotes } = await req.json();
        const session = await auth();

        if (!session?.user?.id) {
            return Response.json({ error: "Unauthorized: No session found." }, { status: 401 });
        }

        // 1. Fetch User Profile
        const { data: profile } = await supabase
            .from("user_profiles")
            .select("*")
            .eq("user_id", session.user.id)
            .single();

        if (!profile) {
            return Response.json({ error: "Profile not found. Please complete onboarding first." }, { status: 404 });
        }

        // 2. Build explicit Generation Prompt
        const generationPrompt = `
You are an elite personal trainer building a concrete, structured workout plan.
The user is ${session.user.name || "the user"}. 

**USER METRICS:**
Age: ${profile.age} | Weight: ${profile.weight}kg | Height: ${profile.height}cm
Fitness Level: ${profile.fitness_level}
Goals: ${profile.goals?.join(", ")}
Available Equipment: ${profile.available_equipment?.join(", ")}
Injuries/Medical: ${profile.injuries || "None"}
Requested Days Per Week: ${profile.workout_days}

**SPECIFIC REQUEST:** 
${requestNotes || "Build a general program based on their profile."}

Generate a hyper-customized, safe, and highly effective workout schedule matching exactly these days and equipment limits.
`;

        // 3. Generate Structured JSON Object via Gemini
        const { object } = await generateObject({
            model: google("gemini-2.5-flash"), // Switched to Flash to bypass Pro strict rate limits
            schema: WorkoutPlanSchema,
            prompt: generationPrompt,
        });

        // 4. Save to Database
        const { error: dbError } = await supabase
            .from("workout_plans")
            .insert({
                user_id: session.user.id,
                plan_content: object
            });

        if (dbError) {
            console.error("Failed to save plan to DB:", dbError);
            return Response.json({ error: `Generation succeeded, but Database Insert failed: ${dbError.message}` }, { status: 500 });
        }

        // 5. Return Success
        return Response.json({ success: true, plan: object });

    } catch (error: any) {
        // This catches AI SDK Zod parsing errors and Gemini connection drops
        console.error("Workout Generation Error:", error);
        return Response.json(
            { error: `AI Generation Error: ${error.message || error.toString()}` },
            { status: 500 }
        );
    }
}
