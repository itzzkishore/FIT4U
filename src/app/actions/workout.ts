"use server";

import { auth } from "@/auth";
import { query } from "@/lib/db";
import { LogProgressSchema, type WorkoutPlan } from "@/lib/schemas";
import { revalidatePath } from "next/cache";

export interface StoredWorkoutPlan extends WorkoutPlan {
  id: string;
  createdAt: string;
}

export interface ProgressLogRecord {
  id: string;
  workout_plan_id: string | null;
  day_number: number | null;
  completed_exercises: string[];
  log_date: string;
}

export async function fetchWorkoutPlan(): Promise<{
  plan: StoredWorkoutPlan | null;
  error?: string;
}> {
  try {
    const session = await auth();
    if (!session?.user?.id) return { plan: null, error: "Unauthorized" };

    const { rows } = await query<{
      id: string;
      plan_content: WorkoutPlan;
      created_at: Date | string;
    }>(
      `SELECT id, plan_content, created_at
       FROM workout_plans
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 1`,
      [session.user.id]
    );

    const row = rows[0];
    if (!row) {
      return { plan: null };
    }

    return {
      plan: {
        id: row.id,
        createdAt:
          row.created_at instanceof Date
            ? row.created_at.toISOString()
            : row.created_at,
        ...row.plan_content,
      },
    };
  } catch (err) {
    console.error("fetchWorkoutPlan error:", err);
    return { plan: null, error: "Failed to load workout plan." };
  }
}

export async function fetchAllWorkoutPlans(): Promise<{
  plans: StoredWorkoutPlan[];
  error?: string;
}> {
  try {
    const session = await auth();
    if (!session?.user?.id) return { plans: [], error: "Unauthorized" };

    const { rows } = await query<{
      id: string;
      plan_content: WorkoutPlan;
      created_at: Date | string;
    }>(
      `SELECT id, plan_content, created_at
       FROM workout_plans
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [session.user.id]
    );

    const plans = rows.map((row) => ({
      id: row.id,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : row.created_at,
      ...row.plan_content,
    }));

    return { plans };
  } catch (err) {
    console.error("fetchAllWorkoutPlans error:", err);
    return { plans: [], error: "Failed to load workout plans." };
  }
}

export async function fetchProgressLogs(): Promise<{
  logs: ProgressLogRecord[];
  error?: string;
}> {
  try {
    const session = await auth();
    if (!session?.user?.id) return { logs: [], error: "Unauthorized" };

    const { rows } = await query<{
      id: string;
      workout_plan_id: string | null;
      day_number: number | null;
      completed_exercises: string[] | null;
      log_date: Date | string;
    }>(
      `SELECT id, workout_plan_id, day_number, completed_exercises, log_date
       FROM progress_logs
       WHERE user_id = $1
       ORDER BY log_date DESC`,
      [session.user.id]
    );

    const logs: ProgressLogRecord[] = rows.map((row) => ({
      id: row.id,
      workout_plan_id: row.workout_plan_id ?? null,
      day_number: typeof row.day_number === "number" ? row.day_number : null,
      completed_exercises: Array.isArray(row.completed_exercises)
        ? row.completed_exercises
        : [],
      log_date:
        row.log_date instanceof Date ? row.log_date.toISOString() : row.log_date,
    }));

    return { logs };
  } catch (err) {
    console.error("fetchProgressLogs error:", err);
    return { logs: [], error: "Failed to load progress logs." };
  }
}

export async function logWorkoutProgress(input: unknown) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized" };

    const parsed = LogProgressSchema.safeParse(input);
    if (!parsed.success) {
      return {
        error: parsed.error.issues[0]?.message || "Invalid progress data.",
      };
    }

    await query(
      `INSERT INTO progress_logs (user_id, workout_plan_id, day_number, completed_exercises, log_date)
       VALUES ($1, $2, $3, $4::jsonb, now())`,
      [
        session.user.id,
        parsed.data.workoutPlanId ?? null,
        parsed.data.dayNumber,
        JSON.stringify(parsed.data.completedExercises),
      ]
    );

    revalidatePath("/progress");
    revalidatePath("/workouts");
    return { success: true };
  } catch (err) {
    console.error("logWorkoutProgress error:", err);
    return { error: "Failed to log workout completion." };
  }
}
