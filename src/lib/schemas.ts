import { z } from "zod";

export const FITNESS_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
export const GENDERS = ["Male", "Female", "Other"] as const;

export const FITNESS_GOALS = [
  "Lose Fat",
  "Build Muscle",
  "Gain Strength",
  "Endurance",
  "Mobility",
] as const;

export const EQUIPMENT_OPTIONS = [
  "Dumbbells",
  "Barbell",
  "Kettlebells",
  "Resistance Bands",
  "Machines",
  "No Equipment",
] as const;

export const UuidSchema = z.string().uuid("Invalid identifier format.");

export const ProfileInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100).optional(),
  age: z.coerce.number().int().min(13, "Age must be at least 13.").max(100, "Age must be 100 or under."),
  gender: z.enum(GENDERS),
  height: z.coerce.number().min(50, "Enter a valid height (cm).").max(260, "Enter a valid height (cm)."),
  weight: z.coerce.number().min(20, "Enter a valid weight (kg).").max(350, "Enter a valid weight (kg)."),
  fitnessLevel: z.enum(FITNESS_LEVELS),
  goals: z.array(z.string().trim().min(1)).min(1, "Select at least one fitness goal.").max(10),
  workoutDays: z.coerce.number().int().min(1, "Choose between 1 and 7 days.").max(7, "Choose between 1 and 7 days."),
  equipment: z.array(z.string().trim().min(1)).max(15).default([]),
  injuries: z.string().trim().max(500).optional().default(""),
});

export type ProfileInput = z.infer<typeof ProfileInputSchema>;

export const WorkoutPlanSchema = z.object({
  planName: z.string().min(1).describe("A catchy, motivating name for this routine"),
  estimatedDurationMins: z.number().min(5).max(240).describe("Total estimated minutes per session"),
  difficulty: z.enum(FITNESS_LEVELS),
  days: z
    .array(
      z.object({
        dayNumber: z.number().int().min(1),
        focus: z.string().min(1).describe("E.g., Upper Body, Leg Day, Active Recovery"),
        warmup: z.array(z.string()).default([]).describe("A few quick warmup movements"),
        exercises: z.array(
          z.object({
            name: z.string().min(1),
            sets: z.number().int().min(1).max(20),
            reps: z.string().min(1).describe("E.g., '10-12', 'AMRAP', or '60s'"),
            restSeconds: z.number().int().min(0).max(600),
            notes: z.string().optional().describe("Form cues or substitutions. Keep it short."),
          })
        ),
        cooldown: z.array(z.string()).default([]).describe("Cooldown stretches"),
      })
    )
    .min(1),
});

export type WorkoutPlan = z.infer<typeof WorkoutPlanSchema>;

export const ChatMessageSchema = z.object({
  id: z.string().optional(),
  role: z.enum(["user", "assistant", "system"]),
  content: z.string().min(1).max(20000),
});

export const ChatRequestSchema = z.object({
  id: UuidSchema,
  messages: z.array(ChatMessageSchema).min(1).max(100),
});

export const ExtractWorkoutRequestSchema = z.object({
  text: z.string().trim().min(10, "Workout text is too short.").max(30000),
});

export const WorkoutRequestSchema = z.object({
  requestNotes: z.string().trim().max(1000).optional(),
});

export const RenameChatSchema = z.object({
  chatId: UuidSchema,
  newTitle: z.string().trim().min(1, "Title cannot be empty.").max(80, "Title is too long."),
});

export const LogProgressSchema = z.object({
  workoutPlanId: UuidSchema.nullable().optional(),
  dayNumber: z.coerce.number().int().min(1).max(14),
  completedExercises: z.array(z.string().trim().min(1)).max(50),
});

/**
 * Helper to normalize legacy lowercase values from older DB records.
 */
export function normalizeFitnessLevel(val?: string | null): (typeof FITNESS_LEVELS)[number] {
  if (!val) return "Beginner";
  const lower = val.toLowerCase();
  if (lower === "intermediate") return "Intermediate";
  if (lower === "advanced") return "Advanced";
  return "Beginner";
}

export function normalizeGender(val?: string | null): (typeof GENDERS)[number] {
  if (!val) return "Male";
  const lower = val.toLowerCase();
  if (lower === "female") return "Female";
  if (lower === "other") return "Other";
  return "Male";
}
