"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dumbbell,
  Clock,
  Calendar,
  Check,
  AlertTriangle,
  Loader2,
  ArrowUpRight,
} from "lucide-react";
import {
  fetchWorkoutPlan,
  logWorkoutProgress,
  type StoredWorkoutPlan,
} from "@/app/actions/workout";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function WorkoutsPage() {
  const router = useRouter();
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);
  const [plan, setPlan] = useState<StoredWorkoutPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Local checklist per day for the current session
  const [checkedByDay, setCheckedByDay] = useState<Record<number, string[]>>({});
  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const [isLogging, setIsLogging] = useState(false);
  const [logMessage, setLogMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadPlan() {
      setIsLoading(true);
      const result = await fetchWorkoutPlan();
      if (result.error) {
        setError(result.error);
      } else if (result.plan) {
        setPlan(result.plan);
        setSelectedDayNum(result.plan.days[0]?.dayNumber ?? 1);
      }
      setIsLoading(false);
    }
    loadPlan();
  }, []);

  const toggleExercise = (dayNum: number, name: string) => {
    setCheckedByDay((prev) => {
      const current = prev[dayNum] || [];
      const next = current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name];
      return { ...prev, [dayNum]: next };
    });
  };

  const handleCompleteDay = async () => {
    if (!plan || !activeDay) return;
    setIsLogging(true);
    setLogMessage(null);

    const checked = checkedByDay[activeDay.dayNumber] || [];
    const exercisesToSave =
      checked.length > 0
        ? checked
        : activeDay.exercises.map((ex) => ex.name);

    const res = await logWorkoutProgress({
      workoutPlanId: plan.id,
      dayNumber: activeDay.dayNumber,
      completedExercises: exercisesToSave,
    });

    if (res.error) {
      setLogMessage(res.error);
    } else {
      setCompletedDays((prev) =>
        prev.includes(activeDay.dayNumber) ? prev : [...prev, activeDay.dayNumber]
      );
      setLogMessage("Session logged to Progress.");
      setTimeout(() => setLogMessage(null), 3500);
    }
    setIsLogging(false);
  };

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto px-4 py-8 md:px-10 custom-scrollbar">
        <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
          <div className="h-9 w-56 bg-secondary rounded-lg" />
          <div className="h-5 w-80 bg-secondary rounded-md" />
          <div className="flex gap-2 pt-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 w-20 bg-secondary rounded-lg" />
            ))}
          </div>
          <div className="h-80 w-full bg-card border border-border rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-destructive" />
        <h2 className="text-xl font-bold">Could not load workout plan</h2>
        <p className="text-sm text-muted-foreground max-w-sm">{error}</p>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-5">
        <div className="w-12 h-12 rounded-xl bg-secondary border border-border flex items-center justify-center">
          <Dumbbell className="w-5 h-5 text-foreground" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold">No active workout plan</h2>
          <p className="text-sm text-muted-foreground max-w-sm">
            Head to Coach to generate a structured weekly schedule tailored to your profile.
          </p>
        </div>
        <button
          onClick={() => router.push("/")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:brightness-95 transition-all"
        >
          Go to Coach
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const activeDay =
    plan.days.find((d) => d.dayNumber === selectedDayNum) || plan.days[0];
  const checkedForDay = checkedByDay[activeDay.dayNumber] || [];
  const isDayLogged = completedDays.includes(activeDay.dayNumber);

  return (
    <div className="flex-1 overflow-y-auto px-5 py-8 pb-24 md:px-10 md:pb-12 custom-scrollbar">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Active Plan · {plan.difficulty}
            </p>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
              {plan.planName}
            </h1>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {plan.days.length} days / week
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              ~{plan.estimatedDurationMins} min
            </span>
          </div>
        </div>

        {/* Horizontal Day Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
          {plan.days.map((day) => {
            const isSelected = day.dayNumber === activeDay.dayNumber;
            const isDone = completedDays.includes(day.dayNumber);
            return (
              <button
                key={day.dayNumber}
                onClick={() => setSelectedDayNum(day.dayNumber)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors",
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:text-foreground hover:border-foreground/25"
                )}
              >
                <span className="tabular-nums">Day {day.dayNumber}</span>
                {isDone && <Check className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>

        {/* Active Day Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDay.dayNumber}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {activeDay.focus}
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                  {checkedForDay.length} / {activeDay.exercises.length} exercises checked
                </p>
              </div>

              <div className="flex items-center gap-3">
                {logMessage && (
                  <span className="text-xs font-medium text-muted-foreground">
                    {logMessage}
                  </span>
                )}
                <button
                  onClick={handleCompleteDay}
                  disabled={isLogging || activeDay.exercises.length === 0}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all disabled:opacity-50",
                    isDayLogged
                      ? "bg-secondary text-foreground border border-border"
                      : "bg-primary text-primary-foreground hover:brightness-95"
                  )}
                >
                  {isLogging ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : isDayLogged ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Logged today
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Mark day complete
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Warmup Strip */}
            {activeDay.warmup && activeDay.warmup.length > 0 && (
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground mb-2">
                  Warmup
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeDay.warmup.map((item, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-1 rounded-md bg-secondary text-foreground"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Exercise Table */}
            {activeDay.exercises.length === 0 ? (
              <div className="bg-card border border-border border-dashed rounded-xl py-10 text-center text-sm text-muted-foreground">
                Active recovery day — hydrate, walk, and stretch.
              </div>
            ) : (
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="hidden md:grid grid-cols-[1fr_80px_100px_80px] gap-4 px-5 py-2.5 border-b border-border bg-secondary/40 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <span>Exercise</span>
                  <span className="text-right">Sets</span>
                  <span className="text-right">Reps</span>
                  <span className="text-right">Rest</span>
                </div>

                <div className="divide-y divide-border">
                  {activeDay.exercises.map((ex, idx) => {
                    const isChecked = checkedForDay.includes(ex.name);
                    return (
                      <div
                        key={`${ex.name}-${idx}`}
                        onClick={() => toggleExercise(activeDay.dayNumber, ex.name)}
                        className="grid grid-cols-1 md:grid-cols-[1fr_80px_100px_80px] gap-3 md:gap-4 px-5 py-4 items-center cursor-pointer hover:bg-secondary/30 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={cn(
                              "w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                              isChecked
                                ? "bg-primary border-primary text-primary-foreground"
                                : "border-border bg-background"
                            )}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "text-sm font-semibold text-foreground",
                                isChecked && "line-through text-muted-foreground"
                              )}
                            >
                              {ex.name}
                            </p>
                            {ex.notes && (
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {ex.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:contents pl-8 md:pl-0 text-xs md:text-sm tabular-nums">
                          <div className="flex items-center gap-1 md:justify-end">
                            <span className="text-muted-foreground md:hidden">Sets:</span>
                            <span className="font-semibold text-foreground">{ex.sets}</span>
                          </div>
                          <div className="flex items-center gap-1 md:justify-end">
                            <span className="text-muted-foreground md:hidden">Reps:</span>
                            <span className="font-semibold text-foreground">{ex.reps}</span>
                          </div>
                          <div className="flex items-center gap-1 md:justify-end">
                            <span className="text-muted-foreground md:hidden">Rest:</span>
                            <span className="text-muted-foreground">{ex.restSeconds}s</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Cooldown Strip */}
            {activeDay.cooldown && activeDay.cooldown.length > 0 && (
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground mb-2">
                  Cooldown
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeDay.cooldown.map((item, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-1 rounded-md bg-secondary text-foreground"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
