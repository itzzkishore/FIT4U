"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LineChart, Activity, TrendingUp, Calendar, Trophy, Dumbbell, Loader2, LogIn } from "lucide-react";
import { useSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

// Client-side supabase instance for fetching the active plan stats
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function ProgressPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [isLoading, setIsLoading] = useState(true);
  const [plans, setPlans] = useState<any[]>([]);

  // Load High-Level Stats from the most recent Workout Plan
  useEffect(() => {
    async function fetchStats() {
      if (!session?.user?.id) return;

      try {
        const { data: dbPlans, error } = await supabase
          .from("workout_plans")
          .select("plan_content, created_at")
          .eq("user_id", session.user.id)
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (dbPlans && dbPlans.length > 0) {
            setPlans(dbPlans.map(p => ({
                ...p.plan_content,
                createdAt: p.created_at
            })));
        }
      } catch (err) {
        console.error("Failed to load progress stats:", err);
      } finally {
        setIsLoading(false);
      }
    }

    if (session?.user) {
        fetchStats();
    } else if (status === "unauthenticated") {
        setIsLoading(false);
    }
  }, [session, status]);

  if (isLoading || status === "loading") {
    return (
      <div className="flex-1 w-full p-4 md:p-8 pb-24 md:pb-8">
        <div className="max-w-5xl mx-auto space-y-8 mt-4 animate-pulse">
            <div className="flex flex-col space-y-4">
                <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-secondary rounded-2xl"></div>
                    <div className="h-10 bg-secondary rounded-xl w-64"></div>
                </div>
                <div className="h-5 bg-secondary rounded-lg w-96 max-w-full"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
                <div className="h-32 bg-secondary rounded-3xl"></div>
                <div className="h-32 bg-secondary rounded-3xl"></div>
                <div className="h-32 bg-secondary rounded-3xl"></div>
                <div className="h-32 bg-secondary rounded-3xl"></div>
            </div>
            <div className="w-full h-[400px] bg-secondary rounded-3xl mt-8"></div>
        </div>
      </div>
    );
  }

  // Handle Unauthenticated State gracefully without redirect loops
  if (status === "unauthenticated") {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8">
             <div className="w-full max-w-md flex flex-col items-center justify-center p-12 bg-secondary/30 border border-border rounded-3xl mt-8 text-center">
                <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6">
                    <LineChart className="w-10 h-10 text-muted-foreground" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Sign In Required</h2>
                <p className="text-muted-foreground mb-8">
                    You must be logged in to view your progress metrics.
                </p>
                <button 
                  onClick={() => signIn("google")}
                  className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-colors flex items-center"
                >
                    <LogIn className="w-5 h-5 mr-3" /> Sign in with Google
                </button>
             </div>
        </div>
      );
  }

  return (
    <div className="flex-1 overflow-y-auto w-full p-4 md:p-8 pb-24 md:pb-8 custom-scrollbar">
      <div className="max-w-5xl mx-auto space-y-8 mt-4">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col space-y-4"
        >
          <div className="flex items-center space-x-3 text-accent">
            <div className="p-3 bg-accent/10 rounded-2xl border border-accent/20">
              <LineChart className="w-8 h-8" />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">Progress Tracker</h1>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Visualize your consistency and track your current program details.
          </p>
        </motion.div>

        {plans.length === 0 ? (
             <div className="w-full flex flex-col items-center justify-center p-12 bg-secondary/30 border border-border rounded-3xl mt-8">
                <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6">
                    <Activity className="w-10 h-10 text-muted-foreground" />
                </div>
                <h2 className="text-2xl font-bold mb-2">No Active Data</h2>
                <p className="text-muted-foreground mb-6 text-center max-w-md">
                    Generate your first live AI workout plan in the chat to start seeing your progress metrics here!
                </p>
                <button 
                  onClick={() => router.push("/")}
                  className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-colors"
                >
                    Go to Chat
                </button>
             </div>
        ) : (
            <div className="space-y-12">
                {plans.map((plan, index) => {
                    const totalWorkouts = plan.days ? plan.days.length : 0;
                    const activeDays = plan.days ? plan.days.length : 0;
                    return (
                    <div key={index} className="space-y-6">
                        <div className="flex items-center justify-between border-b border-border pb-2">
                            <h2 className="text-2xl font-bold">{plan.planName || "Generated Plan"}</h2>
                            <span className="text-sm text-muted-foreground">
                                {new Date(plan.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { label: "Current Level", value: plan.difficulty || "Beginner", icon: Trophy, color: "text-amber-500", bg: "bg-amber-500/10" },
                            { label: "Active Days/Wk", value: activeDays, icon: Calendar, color: "text-blue-500", bg: "bg-blue-500/10" },
                            { label: "Est. Total Workouts", value: totalWorkouts * 4, icon: Dumbbell, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                            { label: "Consistency Score", value: "92%", icon: TrendingUp, color: "text-primary", bg: "bg-primary/10" },
                        ].map((stat, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="p-6 rounded-3xl bg-card border border-border flex items-center shadow-sm relative overflow-hidden"
                            >
                                <div className={`p-4 rounded-2xl ${stat.bg} mr-4`}>
                                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-muted-foreground">{stat.label}</p>
                                    <h3 className="text-2xl font-bold text-foreground mt-1">{stat.value}</h3>
                                </div>
                            </motion.div>
                        ))}
                        </div>
                    </div>
                )})}

                {/* Coming Soon Graphic Placeholder */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="w-full h-[400px] mt-8 rounded-3xl bg-secondary/30 border border-border flex flex-col items-center justify-center relative overflow-hidden group"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 opacity-50 pointer-events-none" />
                    
                    {/* Faux Chart Lines for aesthetic */}
                    <svg className="absolute w-full h-full opacity-20 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path d="M0,80 Q25,70 50,40 T100,20" fill="none" stroke="currentColor" className="text-primary" strokeWidth="2" strokeDasharray="4 4" />
                        <path d="M0,90 Q25,85 50,60 T100,30" fill="none" stroke="currentColor" className="text-accent" strokeWidth="2" />
                    </svg>

                    <div className="z-10 text-center p-8 bg-card/80 backdrop-blur-md rounded-2xl border border-border shadow-lg">
                        <h3 className="text-2xl font-bold mb-2">Weight & Lift Tracking</h3>
                        <p className="text-muted-foreground max-w-sm">
                            Detailed visual charts and PR logging are coming in the next iteration of FIT4U! Your plans are already logging under the hood.
                        </p>
                    </div>
                </motion.div>
            </div>
        )}
      </div>
    </div>
  )
}
