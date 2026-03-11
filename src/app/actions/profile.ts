"use server";

import { auth } from "@/auth";
import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";

// Initialize Supabase admin client (Server-Only, bypasses RLS)
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function saveUserProfile(formData: any) {
    try {
        const session = await auth();
        
        if (!session?.user?.id) {
            return { error: "You must be logged in to save a profile." };
        }

        const userId = session.user.id;

        // Clean and prepare the data for the database
        const profileData = {
            user_id: userId,
            age: parseInt(formData.age),
            gender: formData.gender,
            height: formData.height.toString(),
            weight: formData.weight.toString(),
            fitness_level: formData.fitnessLevel,
            goals: formData.goals,
            workout_days: parseInt(formData.workoutDays),
            available_equipment: formData.equipment,
            injuries: formData.injuries,
        };

        // Upsert to handle both creation and updates
        const { error } = await supabase
            .from("user_profiles")
            .upsert(
                { ...profileData },
                { onConflict: 'user_id' }
            );

        if (error) {
            console.error("Supabase Profile Insert Error:", error);
            // Return stringified postgres error to the UI for deep debugging
            return { error: `DB Error: ${error.message} (Code: ${error.code})` };
        }

        revalidatePath("/");
        revalidatePath("/profile");

        return { success: true };
    } catch (error: any) {
        console.error("Profile Action Error:", error);
        return { error: `Action Error: ${error.message || "Unknown error occurred"}` };
    }
}
