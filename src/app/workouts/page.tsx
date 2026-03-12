"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/sidebar";
import { Activity, Calendar, Clock, ChevronDown, CheckCircle2, PlayCircle, Dumbbell, AlertTriangle } from "lucide-react";
import { fetchWorkoutPlan } from "@/app/actions/workout";
import { useRouter } from "next/navigation";

// Define the TypeScript interfaces based on the Zod schema we created in /api/workout/route.ts
interface Exercise {
    name: string;
    sets: number;
    reps: string;
    restSeconds: number;
    notes?: string;
}

interface WorkoutDay {
    dayNumber: number;
    focus: string;
    warmup: string[];
    exercises: Exercise[];
    cooldown: string[];
}

interface WorkoutPlan {
    planName: string;
    estimatedDurationMins: number;
    difficulty: string;
    days: WorkoutDay[];
}

export default function WorkoutsPage() {
    const router = useRouter();
    const [expandedDay, setExpandedDay] = useState<number | null>(1);
    
    // State for the dynamically fetched plan
    const [plan, setPlan] = useState<WorkoutPlan | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadPlan() {
            setIsLoading(true);
            const result = await fetchWorkoutPlan();
            
            if (result.error) {
                setError(result.error);
            } else if (result.plan) {
                setPlan(result.plan as WorkoutPlan);
            }
            
            setIsLoading(false);
        }
        
        loadPlan();
    }, []);

    return (
        <div className="flex h-[100dvh] overflow-hidden bg-background">
            <div className="hidden md:flex h-full">
                <Sidebar />
            </div>

            <main className="flex-1 overflow-y-auto px-4 py-8 pb-24 md:px-12 lg:px-24 md:pb-12">
                {isLoading ? (
                    // LOADING STATE SKELETON
                    <div className="max-w-4xl mx-auto space-y-8 animate-pulse mt-4">
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                            <div className="flex flex-col">
                                <div className="flex items-center space-x-4 mb-4">
                                    <div className="w-12 h-12 bg-secondary rounded-xl"></div>
                                    <div className="h-10 bg-secondary rounded-xl w-64"></div>
                                </div>
                                <div className="h-6 bg-secondary rounded-lg w-48"></div>
                            </div>
                            <div className="flex gap-4">
                                <div className="h-10 w-32 bg-secondary rounded-xl border border-border"></div>
                                <div className="h-10 w-32 bg-secondary rounded-xl border border-border"></div>
                            </div>
                        </div>

                        <div className="h-px bg-border w-full my-8" />

                        {/* Days Accordion Skeletons */}
                        <div className="space-y-6">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="w-full h-24 bg-card rounded-2xl border border-border"></div>
                            ))}
                        </div>
                    </div>
                ) : error ? (
                    // ERROR STATE
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto">
                        <AlertTriangle className="w-16 h-16 text-destructive mb-4" />
                        <h2 className="text-3xl font-bold text-foreground">Something went wrong</h2>
                        <p className="text-muted-foreground text-lg">{error}</p>
                    </div>
                ) : !plan ? (
                    // EMPTY STATE (No plan generated yet)
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-8 max-w-2xl mx-auto">
                        <div className="bg-secondary/50 p-6 rounded-3xl mb-4">
                            <Activity className="w-20 h-20 text-accent" />
                        </div>
                        <h2 className="text-4xl font-bold text-foreground">No Active Plan Found</h2>
                        <p className="text-muted-foreground text-xl leading-relaxed">
                            You haven't generated a customized workout plan yet. Head over to the AI Coach chat and ask it to build you a schedule!
                        </p>
                        <button
                            onClick={() => router.push("/")}
                            className="mt-8 px-8 py-4 bg-primary text-primary-foreground rounded-2xl font-semibold text-lg hover:bg-primary/90 transition-all shadow-xl shadow-primary/20"
                        >
                            Talk to Coach
                        </button>
                    </div>
                ) : (
                    // SUCCESS STATE: Render the dynamically fetched real plan
                    <div className="max-w-4xl mx-auto space-y-8">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
                        >
                            <div>
                                <div className="flex items-center space-x-3 mb-4">
                                    <div className="bg-primary/20 p-2.5 rounded-xl">
                                        <Activity className="w-6 h-6 text-primary" />
                                    </div>
                                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Your Plan</h1>
                                </div>
                                <p className="text-xl text-muted-foreground">
                                    {plan.planName}
                                </p>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex items-center space-x-2 bg-secondary/50 px-4 py-2 rounded-xl border border-border">
                                    <Calendar className="w-5 h-5 text-accent" />
                                    <span className="font-medium">{plan.days.length} Days/Week</span>
                                </div>
                                <div className="flex items-center space-x-2 bg-secondary/50 px-4 py-2 rounded-xl border border-border">
                                    <Clock className="w-5 h-5 text-primary" />
                                    <span className="font-medium">~{plan.estimatedDurationMins} min/day</span>
                                </div>
                            </div>
                        </motion.div>

                        <div className="h-px bg-border w-full my-8" />

                        {/* Days Accordion */}
                        <div className="space-y-6">
                            {plan.days.map((dayPlan, i) => (
                                <motion.div
                                    key={dayPlan.dayNumber}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm"
                                >
                                    <button
                                        onClick={() => setExpandedDay(expandedDay === dayPlan.dayNumber ? null : dayPlan.dayNumber)}
                                        className="w-full px-6 py-5 flex items-center justify-between bg-card hover:bg-secondary/50 transition-colors"
                                    >
                                        <div className="flex items-center space-x-6">
                                            <div className="flex flex-col items-center justify-center w-14 h-14 rounded-full bg-secondary border border-border text-foreground font-bold text-xl shadow-inner">
                                                D{dayPlan.dayNumber}
                                            </div>
                                            <div className="text-left">
                                                <h3 className="text-xl font-bold">{dayPlan.focus}</h3>
                                                {/* <p className="text-sm text-muted-foreground mt-1">{dayPlan.focus}</p> */}
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-6">
                                            <ChevronDown className={`w-6 h-6 text-muted-foreground transition-transform duration-300 ${expandedDay === dayPlan.dayNumber ? "rotate-180" : ""}`} />
                                        </div>
                                    </button>

                                    <AnimatePresence>
                                        {expandedDay === dayPlan.dayNumber && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-6 pb-6 pt-2">
                                                    {dayPlan.exercises.length === 0 ? (
                                                        <div className="flex items-center justify-center py-8 text-muted-foreground bg-secondary/30 rounded-xl border border-border border-dashed">
                                                            <span>Enjoy your rest day. Hydrate and stretch!</span>
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-4">
                                                            {/* Warmup Section */}
                                                            {dayPlan.warmup && dayPlan.warmup.length > 0 && (
                                                                <div className="mb-6 p-4 bg-accent/10 rounded-xl border border-accent/20">
                                                                    <h4 className="text-sm font-bold text-accent uppercase tracking-wider mb-2">Warmup Focus</h4>
                                                                    <ul className="list-disc list-inside text-sm text-foreground/80 space-y-1">
                                                                        {dayPlan.warmup.map((w, idx) => <li key={idx}>{w}</li>)}
                                                                    </ul>
                                                                </div>
                                                            )}

                                                            {/* Main Exercises */}
                                                            {dayPlan.exercises.map((ex, idx) => (
                                                                <div key={idx} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-secondary/30 rounded-xl border border-border hover:border-primary/50 transition-colors group">
                                                                    <div className="flex-1 pr-4">
                                                                        <h4 className="font-bold text-lg flex items-center">
                                                                            <span className="text-primary mr-3 text-sm">{idx + 1}</span>
                                                                            {ex.name}
                                                                        </h4>
                                                                        {ex.notes && <p className="text-sm text-muted-foreground mt-1">{ex.notes}</p>}
                                                                    </div>
                                                                    <div className="flex items-center gap-6 mt-4 md:mt-0 text-sm font-medium">
                                                                        <div className="flex flex-col items-center">
                                                                            <span className="text-muted-foreground text-xs uppercase tracking-wider">Sets</span>
                                                                            <span className="text-lg">{ex.sets}</span>
                                                                        </div>
                                                                        <div className="w-px h-8 bg-border" />
                                                                        <div className="flex flex-col items-center">
                                                                            <span className="text-muted-foreground text-xs uppercase tracking-wider">Reps</span>
                                                                            <span className="text-lg">{ex.reps}</span>
                                                                        </div>
                                                                        <div className="w-px h-8 bg-border" />
                                                                        <div className="flex flex-col items-center min-w-[60px]">
                                                                            <span className="text-muted-foreground text-xs uppercase tracking-wider">Rest</span>
                                                                            <span className="text-lg text-accent">{ex.restSeconds}s</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
