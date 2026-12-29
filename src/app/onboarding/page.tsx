"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft, LogIn, AlertCircle, ShieldCheck } from "lucide-react";
import { signIn, useSession } from "next-auth/react";
import { hasUserProfile, saveUserProfile } from "@/app/actions/profile";
import {
  FITNESS_LEVELS,
  FITNESS_GOALS,
  EQUIPMENT_OPTIONS,
  GENDERS,
} from "@/lib/schemas";
import { cn } from "@/lib/utils";

const TOTAL_STEPS = 4;
const emptySubscribe = () => () => {};

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [step, setStep] = useState<number>(() => {
    if (typeof window === "undefined") return 1;
    const saved = sessionStorage.getItem("fit4u_onboarding_step");
    const n = saved ? parseInt(saved, 10) : 1;
    return !isNaN(n) && n >= 1 && n <= TOTAL_STEPS ? n : 1;
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [existingProfile, setExistingProfile] = useState(false);

  interface OnboardingFormState {
    name: string;
    age: string;
    gender: string;
    height: string;
    weight: string;
    fitnessLevel: string;
    goals: string[];
    workoutDays: string;
    equipment: string[];
    injuries: string;
  }

  const [formData, setFormData] = useState<OnboardingFormState>(() => {
    const defaults: OnboardingFormState = {
      name: "",
      age: "",
      gender: "",
      height: "",
      weight: "",
      fitnessLevel: "Beginner",
      goals: [],
      workoutDays: "3",
      equipment: [],
      injuries: "",
    };
    if (typeof window === "undefined") return defaults;
    const savedData = sessionStorage.getItem("fit4u_onboarding_data");
    if (!savedData) return defaults;
    try {
      return { ...defaults, ...(JSON.parse(savedData) as Partial<OnboardingFormState>) };
    } catch {
      return defaults;
    }
  });

  useEffect(() => {
    async function check() {
      if (status === "authenticated" && session?.user?.id) {
        const res = await hasUserProfile();
        if (res.hasProfile) {
          setExistingProfile(true);
          sessionStorage.removeItem("fit4u_onboarding_data");
          sessionStorage.removeItem("fit4u_onboarding_step");
        }
      }
    }
    check();
  }, [status, session]);

  useEffect(() => {
    sessionStorage.setItem("fit4u_onboarding_data", JSON.stringify(formData));
    sessionStorage.setItem("fit4u_onboarding_step", step.toString());
  }, [formData, step]);

  const toggleItem = (field: "goals" | "equipment", item: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter((i) => i !== item)
        : [...prev[field], item],
    }));
  };

  const handleNext = () => {
    setErrorMsg("");
    if (step === 1 && (!formData.name.trim() || !formData.age || !formData.gender)) {
      setErrorMsg("Please fill in your name, age, and gender.");
      return;
    }
    if (step === 2 && (!formData.height || !formData.weight)) {
      setErrorMsg("Please enter your height and weight.");
      return;
    }
    if (step === 3) {
      const days = parseInt(formData.workoutDays, 10);
      if (formData.goals.length === 0) {
        setErrorMsg("Select at least one fitness goal.");
        return;
      }
      if (isNaN(days) || days < 1 || days > 7) {
        setErrorMsg("Workout days must be between 1 and 7.");
        return;
      }
    }
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < TOTAL_STEPS) {
      handleNext();
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    const result = await saveUserProfile(formData);
    if (result?.error) {
      setErrorMsg(result.error);
      setIsSubmitting(false);
    } else {
      sessionStorage.removeItem("fit4u_onboarding_data");
      sessionStorage.removeItem("fit4u_onboarding_step");
      router.push("/");
    }
  };

  const isLoginError = errorMsg.includes("Please Sign In");
  const progressPct = (step / TOTAL_STEPS) * 100;

  if (!isClient) {
    return <div className="min-h-[100dvh] w-full bg-background" />;
  }

  return (
    <div className="min-h-[100dvh] w-full overflow-y-auto bg-background flex flex-col">
      {/* Minimal top progress bar */}
      <div className="w-full h-1 bg-secondary">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: existingProfile ? "100%" : `${progressPct}%` }}
        />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-5 py-12">
        <div className="w-full max-w-lg space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block" />
              <span className="text-base font-bold tracking-tight font-[family-name:var(--font-heading)]">
                FIT4U
              </span>
            </div>
            {!existingProfile && (
              <span className="text-xs font-medium text-muted-foreground tabular-nums">
                Step {step} of {TOTAL_STEPS}
              </span>
            )}
          </div>

          <motion.div
            key={existingProfile ? "exists" : step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-card border border-border rounded-2xl p-6 md:p-8"
          >
            {existingProfile ? (
              <div className="text-center space-y-5 py-4">
                <div className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h1 className="text-2xl font-bold">Profile already set up</h1>
                  <p className="text-sm text-muted-foreground">
                    Your existing FIT4U profile is active. You can update your details anytime in Settings.
                  </p>
                </div>
                <button
                  onClick={() => router.push("/")}
                  className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:brightness-95 transition-all"
                >
                  Continue to Coach
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {step === 1 && (
                  <div className="space-y-5">
                    <div>
                      <h1 className="text-2xl font-bold">Basic information</h1>
                      <p className="text-sm text-muted-foreground mt-1">
                        Helps personalize coaching tone and baseline targets.
                      </p>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Full name
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Alex Morgan"
                          className="w-full bg-background border border-border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-foreground/40"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                            Age
                          </label>
                          <input
                            type="number"
                            min={13}
                            max={100}
                            required
                            value={formData.age}
                            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                            placeholder="24"
                            className="w-full bg-background border border-border rounded-lg px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:border-foreground/40"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                            Gender
                          </label>
                          <select
                            required
                            value={formData.gender}
                            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                            className="w-full bg-background border border-border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-foreground/40"
                          >
                            <option value="" disabled>
                              Select
                            </option>
                            {GENDERS.map((g) => (
                              <option key={g} value={g}>
                                {g}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <div>
                      <h1 className="text-2xl font-bold">Body metrics</h1>
                      <p className="text-sm text-muted-foreground mt-1">
                        Used to scale training volume and intensity.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Height (cm)
                        </label>
                        <input
                          type="number"
                          min={50}
                          max={260}
                          required
                          value={formData.height}
                          onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                          placeholder="175"
                          className="w-full bg-background border border-border rounded-lg px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:border-foreground/40"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Weight (kg)
                        </label>
                        <input
                          type="number"
                          min={20}
                          max={350}
                          required
                          value={formData.weight}
                          onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                          placeholder="72"
                          className="w-full bg-background border border-border rounded-lg px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:border-foreground/40"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-2">
                        Experience level
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {FITNESS_LEVELS.map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => setFormData({ ...formData, fitnessLevel: level })}
                            className={cn(
                              "py-2.5 rounded-lg border text-xs font-semibold transition-colors",
                              formData.fitnessLevel === level
                                ? "bg-primary border-primary text-primary-foreground"
                                : "bg-background border-border text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-5">
                    <div>
                      <h1 className="text-2xl font-bold">Training goals</h1>
                      <p className="text-sm text-muted-foreground mt-1">
                        Choose one or more goals and your weekly schedule.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {FITNESS_GOALS.map((goal) => {
                        const selected = formData.goals.includes(goal);
                        return (
                          <button
                            key={goal}
                            type="button"
                            onClick={() => toggleItem("goals", goal)}
                            className={cn(
                              "px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors",
                              selected
                                ? "bg-primary border-primary text-primary-foreground"
                                : "bg-background border-border text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {goal}
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                        Workout days per week
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={7}
                        required
                        value={formData.workoutDays}
                        onChange={(e) => setFormData({ ...formData, workoutDays: e.target.value })}
                        className="w-28 bg-background border border-border rounded-lg px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:border-foreground/40"
                      />
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-5">
                    <div>
                      <h1 className="text-2xl font-bold">Equipment & notes</h1>
                      <p className="text-sm text-muted-foreground mt-1">
                        So your plans never suggest gear you don&apos;t have.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {EQUIPMENT_OPTIONS.map((eq) => {
                        const selected = formData.equipment.includes(eq);
                        return (
                          <button
                            key={eq}
                            type="button"
                            onClick={() => toggleItem("equipment", eq)}
                            className={cn(
                              "px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors",
                              selected
                                ? "bg-primary border-primary text-primary-foreground"
                                : "bg-background border-border text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {eq}
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                        Injuries or limitations (optional)
                      </label>
                      <textarea
                        rows={3}
                        value={formData.injuries}
                        onChange={(e) => setFormData({ ...formData, injuries: e.target.value })}
                        placeholder="e.g. lower back sensitivity, recovering knee..."
                        className="w-full bg-background border border-border rounded-lg px-3.5 py-2.5 text-sm resize-none focus:outline-none focus:border-foreground/40"
                      />
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="p-3 bg-destructive/10 border border-destructive/25 rounded-lg flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-destructive">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                    {isLoginError && (
                      <button
                        type="button"
                        onClick={() => signIn("google")}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-destructive text-destructive-foreground text-xs font-semibold shrink-0"
                      >
                        <LogIn className="w-3.5 h-3.5" /> Sign in
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => Math.max(s - 1, 1))}
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Back
                    </button>
                  ) : (
                    <div />
                  )}

                  {step < TOTAL_STEPS ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:brightness-95 transition-all"
                    >
                      Continue <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:brightness-95 transition-all disabled:opacity-50"
                    >
                      {isSubmitting ? "Saving..." : "Complete profile"}
                    </button>
                  )}
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
