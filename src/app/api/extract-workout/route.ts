import { createGroq } from "@ai-sdk/groq";
import { generateText } from "ai";
import { z } from "zod";
import { auth } from "@/auth";
import { createClient } from "@supabase/supabase-js";

// Initialize Groq client
const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });

// Initialize Supabase admin client (Server-Only)
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export const maxDuration = 60;

const WorkoutPlanSchema = z.object({
    planName: z.string(),
    estimatedDurationMins: z.number(),
    difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
    days: z.array(z.object({
        dayNumber: z.number(),
        focus: z.string(),
        warmup: z.array(z.string()),
        exercises: z.array(z.object({
            name: z.string(),
            sets: z.number(),
            reps: z.string(),
            restSeconds: z.number(),
            notes: z.string().optional(),
        })),
        cooldown: z.array(z.string()),
    }))
});

export async function POST(req: Request) {
    try {
        const { text } = await req.json();
        const session = await auth();

        if (!session?.user?.id) {
            return Response.json({ error: "Unauthorized: No session found." }, { status: 401 });
        }

        const prompt = `
Extract the fitness advice below into a JSON workout plan. 
Respond ONLY with the raw JSON object. NO markdown, NO code blocks, NO preamble.

RAW TEXT:
---
${text}
---

JSON SCHEMA:
{
  "planName": "string",
  "estimatedDurationMins": number,
  "difficulty": "Beginner" | "Intermediate" | "Advanced",
  "days": [
    {
      "dayNumber": number,
      "focus": "string",
      "warmup": ["string"],
      "exercises": [
        { "name": "string", "sets": number, "reps": "string", "restSeconds": number, "notes": "string" }
      ],
      "cooldown": ["string"]
    }
  ]
}
`;

        const { text: resultText } = await generateText({
            model: groq("llama-3.1-8b-instant"),
            prompt: prompt,
            temperature: 0.1, // Low temp for structured stability
        });

        // Clean potentially problematic markdown blocks if model ignored "NO code blocks"
        const cleanJson = resultText.replace(/```json|```/g, "").trim();
        const object = JSON.parse(cleanJson);
        
        // Validate with Zod to be 100% sure
        const validatedData = WorkoutPlanSchema.parse(object);

        const { error: dbError } = await supabase
            .from("workout_plans")
            .insert({
                user_id: session.user.id,
                plan_content: validatedData
            });

        if (dbError) {
            return Response.json({ error: `DB failed: ${dbError.message}` }, { status: 500 });
        }

        return Response.json({ success: true, plan: validatedData });

    } catch (error: any) {
        console.error("Manual Extraction Error:", error);
        return Response.json(
            { error: `Extraction Error: ${error.message || error.toString()}` },
            { status: 500 }
        );
    }
}

