"use server";

import { auth } from "@/auth";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase admin client
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function fetchWorkoutPlan() {
    try {
        const session = await auth();
        if (!session?.user?.id) return { error: "Unauthorized" };

        const { data, error } = await supabase
            .from("workout_plans")
            .select("plan_content, created_at")
            .eq("user_id", session.user.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

        if (error) {
            // PGRST116 means zero rows found (User has no plan yet)
            if (error.code === 'PGRST116') {
                return { plan: null };
            }
            console.error("Fetch Plan Error:", error);
            return { error: "Failed to load workout plan." };
        }

        return { plan: data.plan_content };
    } catch (err) {
        console.error(err);
        return { error: "An unexpected error occurred." };
    }
}
