"use server";

import { auth } from "@/auth";
import { query } from "@/lib/db";
import {
  ProfileInputSchema,
  normalizeFitnessLevel,
  normalizeGender,
} from "@/lib/schemas";
import { revalidatePath } from "next/cache";

export interface UserProfileRecord {
  name: string;
  age: string;
  gender: "Male" | "Female" | "Other";
  height: string;
  weight: string;
  fitnessLevel: "Beginner" | "Intermediate" | "Advanced";
  goals: string[];
  workoutDays: string;
  equipment: string[];
  injuries: string;
}

interface ProfileRow {
  id: string;
  user_id: string;
  name: string | null;
  age: number | null;
  gender: string | null;
  height: string | null;
  weight: string | null;
  fitness_level: string | null;
  goals: string[] | null;
  workout_days: number | null;
  available_equipment: string[] | null;
  injuries: string | null;
}

export async function hasUserProfile(): Promise<{ hasProfile: boolean }> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { hasProfile: false };
    }

    const { rows } = await query<{ id: string }>(
      `SELECT id FROM user_profiles WHERE user_id = $1 LIMIT 1`,
      [session.user.id]
    );

    return { hasProfile: rows.length > 0 };
  } catch (err) {
    console.error("hasUserProfile error:", err);
    return { hasProfile: false };
  }
}

export async function getUserProfile(): Promise<{
  profile: UserProfileRecord | null;
  error?: string;
}> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { profile: null, error: "Unauthorized" };
    }

    const { rows } = await query<ProfileRow>(
      `SELECT * FROM user_profiles WHERE user_id = $1 LIMIT 1`,
      [session.user.id]
    );

    const data = rows[0];
    if (!data) {
      return { profile: null };
    }

    return {
      profile: {
        name: data.name || session.user.name || "",
        age: data.age?.toString() || "",
        gender: normalizeGender(data.gender),
        height: data.height?.toString() || "",
        weight: data.weight?.toString() || "",
        fitnessLevel: normalizeFitnessLevel(data.fitness_level),
        goals: Array.isArray(data.goals) ? data.goals : [],
        workoutDays: data.workout_days?.toString() || "3",
        equipment: Array.isArray(data.available_equipment)
          ? data.available_equipment
          : [],
        injuries: data.injuries || "",
      },
    };
  } catch (err) {
    console.error("getUserProfile error:", err);
    return { profile: null, error: "Failed to load profile." };
  }
}

export async function saveUserProfile(formData: unknown) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return { error: "Please Sign In to save your profile." };
    }

    const parsed = ProfileInputSchema.safeParse(formData);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return { error: firstIssue?.message || "Invalid profile information." };
    }

    const data = parsed.data;

    await query(
      `INSERT INTO user_profiles (
        user_id, name, age, gender, height, weight,
        fitness_level, goals, workout_days, available_equipment,
        injuries, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10::jsonb, $11, now())
      ON CONFLICT (user_id) DO UPDATE SET
        name = EXCLUDED.name,
        age = EXCLUDED.age,
        gender = EXCLUDED.gender,
        height = EXCLUDED.height,
        weight = EXCLUDED.weight,
        fitness_level = EXCLUDED.fitness_level,
        goals = EXCLUDED.goals,
        workout_days = EXCLUDED.workout_days,
        available_equipment = EXCLUDED.available_equipment,
        injuries = EXCLUDED.injuries,
        updated_at = now()`,
      [
        session.user.id,
        data.name || session.user.name || null,
        data.age,
        data.gender,
        String(data.height),
        String(data.weight),
        data.fitnessLevel,
        JSON.stringify(data.goals),
        data.workoutDays,
        JSON.stringify(data.equipment),
        data.injuries || "",
      ]
    );

    revalidatePath("/");
    revalidatePath("/settings");
    revalidatePath("/onboarding");
    revalidatePath("/workouts");
    revalidatePath("/progress");

    return { success: true };
  } catch (error) {
    console.error("Profile Action Error:", error);
    return { error: "Failed to save your profile. Please try again." };
  }
}
