import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { auth } from "@/auth";
import { query } from "@/lib/db";
import { WorkoutPlanSchema, WorkoutRequestSchema } from "@/lib/schemas";

export const maxDuration = 60;

interface ProfileRow {
  name: string | null;
  age: number | null;
  height: string | null;
  weight: string | null;
  fitness_level: string | null;
  goals: string[] | null;
  workout_days: number | null;
  available_equipment: string[] | null;
  injuries: string | null;
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json(
        { error: "Unauthorized. Please sign in first." },
        { status: 401 }
      );
    }

    const rawBody = await req.json().catch(() => ({}));
    const parsedBody = WorkoutRequestSchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return Response.json(
        { error: parsedBody.error.issues[0]?.message || "Invalid request payload." },
        { status: 400 }
      );
    }

    const { rows } = await query<ProfileRow>(
      `SELECT name, age, height, weight, fitness_level,
              goals, workout_days, available_equipment, injuries
       FROM user_profiles
       WHERE user_id = $1
       LIMIT 1`,
      [session.user.id]
    );

    const profile = rows[0];
    if (!profile) {
      return Response.json(
        { error: "Profile not found. Please complete onboarding first." },
        { status: 404 }
      );
    }

    const generationPrompt = `
You are an elite personal trainer building a concrete, structured workout plan.
The user is ${profile.name || session.user.name || "the user"}.

USER METRICS:
Age: ${profile.age} | Weight: ${profile.weight}kg | Height: ${profile.height}cm
Fitness Level: ${profile.fitness_level}
Goals: ${Array.isArray(profile.goals) ? profile.goals.join(", ") : "General Fitness"}
Available Equipment: ${Array.isArray(profile.available_equipment) ? profile.available_equipment.join(", ") : "Bodyweight only"}
Injuries/Medical: ${profile.injuries || "None"}
Requested Days Per Week: ${profile.workout_days}

SPECIFIC REQUEST:
${parsedBody.data.requestNotes || "Build a general program based on their profile."}

Generate a customized, safe, and effective workout schedule matching their days and equipment limits.
`;

    const { object } = await generateObject({
      model: google("gemini-2.5-flash"),
      schema: WorkoutPlanSchema,
      prompt: generationPrompt,
    });

    const insertRes = await query<{ id: string }>(
      `INSERT INTO workout_plans (user_id, plan_content)
       VALUES ($1, $2::jsonb)
       RETURNING id`,
      [session.user.id, JSON.stringify(object)]
    );

    return Response.json({
      success: true,
      id: insertRes.rows[0]?.id,
      plan: object,
    });
  } catch (error) {
    console.error("Workout Generation Error:", error);
    return Response.json(
      { error: "Could not generate a workout plan right now. Please try again." },
      { status: 500 }
    );
  }
}
