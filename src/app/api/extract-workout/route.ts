import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { auth } from "@/auth";
import { query } from "@/lib/db";
import { ExtractWorkoutRequestSchema, WorkoutPlanSchema } from "@/lib/schemas";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json(
        { error: "Unauthorized. Please sign in first." },
        { status: 401 }
      );
    }

    const rawBody = await req.json().catch(() => null);
    const parsedBody = ExtractWorkoutRequestSchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return Response.json(
        { error: parsedBody.error.issues[0]?.message || "Invalid workout text." },
        { status: 400 }
      );
    }

    const prompt = `
Extract the workout routine from the coaching message below into a clean, structured weekly workout plan.

Rules:
- Convert every workout day mentioned (e.g., Full-Body A/B/C, Day 1/2/3, Push/Pull/Legs) into sequential numbered days (1, 2, 3...).
- If exact rest times aren't stated, pick sensible defaults (e.g. 60 or 75 seconds).
- If sets are stated as a range like "3-4", use the integer 3.
- Include short warmup and cooldown items when mentioned (or sensible empty arrays if omitted).
- Always estimate realistic estimatedDurationMins (e.g. 45).
- Always choose difficulty as exactly one of: "Beginner", "Intermediate", "Advanced".

COACHING MESSAGE:
---
${parsedBody.data.text}
---
`;

    const { object: plan } = await generateObject({
      model: google("gemini-2.5-flash"),
      schema: WorkoutPlanSchema,
      prompt,
    });

    const insertRes = await query<{ id: string }>(
      `INSERT INTO workout_plans (user_id, plan_content)
       VALUES ($1, $2::jsonb)
       RETURNING id`,
      [session.user.id, JSON.stringify(plan)]
    );

    return Response.json({
      success: true,
      id: insertRes.rows[0]?.id,
      plan,
    });
  } catch (error) {
    console.error("Workout Extraction Error:", error);
    return Response.json(
      { error: "Could not save this workout plan right now. Please try again." },
      { status: 500 }
    );
  }
}
