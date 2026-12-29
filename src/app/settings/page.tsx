"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import { Save, AlertCircle, Loader2, LogIn, Check } from "lucide-react";
import { useSession, signIn } from "next-auth/react";
import {
  getUserProfile,
  saveUserProfile,
  type UserProfileRecord,
} from "@/app/actions/profile";
import {
  FITNESS_LEVELS,
  FITNESS_GOALS,
  EQUIPMENT_OPTIONS,
  GENDERS,
} from "@/lib/schemas";
import { cn } from "@/lib/utils";

const EMPTY_PROFILE: UserProfileRecord = {
  name: "",
  age: "",
  gender: "Male",
  height: "",
  weight: "",
  fitnessLevel: "Beginner",
  goals: [],
  workoutDays: "3",
  equipment: [],
  injuries: "",
};

export default function SettingsPage() {
  const { data: session, status } = useSession();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<UserProfileRecord>(EMPTY_PROFILE);

  useEffect(() => {
    async function load() {
      if (status === "loading") return;
      if (!session?.user?.id) {
        setIsLoading(false);
        return;
      }

      const { profile, error: loadErr } = await getUserProfile();
      if (loadErr) {
        setError(loadErr);
      } else if (profile) {
        setFormData(profile);
      } else {
        setFormData({ ...EMPTY_PROFILE, name: session.user.name || "" });
      }
      setIsLoading(false);
    }

    load();
  }, [session, status]);

  const toggleItem = (field: "goals" | "equipment", item: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter((i) => i !== item)
        : [...prev[field], item],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(false);

    const res = await saveUserProfile(formData);
    if (res.error) {
      setError(res.error);
    } else {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3500);
    }
    setIsSaving(false);
  };

  if (isLoading || status === "loading") {
    return (
      <div className="flex-1 overflow-y-auto px-4 py-8 md:px-10">
        <div className="max-w-3xl mx-auto space-y-6 animate-pulse">
          <div className="h-9 w-48 bg-secondary rounded-lg" />
          <div className="h-96 bg-card border border-border rounded-2xl" />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h2 className="text-2xl font-bold">Sign in to manage settings</h2>
        <p className="text-sm text-muted-foreground max-w-sm">
          Update your body metrics, goals, and available equipment.
        </p>
        <button
          onClick={() => signIn("google", { callbackUrl: "/settings" })}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:brightness-95 transition-all"
        >
          <LogIn className="w-4 h-4" />
          Sign in with Google
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-5 py-8 pb-24 md:px-10 md:pb-12 custom-scrollbar">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Profile
            </p>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Settings
            </h1>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:brightness-95 transition-all disabled:opacity-50 self-start sm:self-auto"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                Save changes
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/25 text-destructive text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-xl bg-card border border-primary/50 text-foreground text-xs flex items-center gap-2.5">
            <Check className="w-4 h-4 text-primary shrink-0" />
            <span>Profile saved successfully.</span>
          </div>
        )}

        {/* Linear-style two-column hairline rows */}
        <div className="bg-card border border-border rounded-2xl divide-y divide-border">
          <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-3 md:gap-6 p-5 items-center">
            <div>
              <p className="text-sm font-semibold">Name</p>
              <p className="text-xs text-muted-foreground">Displayed in coaching context</p>
            </div>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full max-w-sm bg-background border border-border rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-foreground/40"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-3 md:gap-6 p-5 items-center">
            <div>
              <p className="text-sm font-semibold">Body metrics</p>
              <p className="text-xs text-muted-foreground">Age, height (cm), weight (kg)</p>
            </div>
            <div className="grid grid-cols-3 gap-3 max-w-sm">
              <input
                type="number"
                min={13}
                max={100}
                required
                placeholder="Age"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="bg-background border border-border rounded-lg px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-foreground/40"
              />
              <input
                type="number"
                min={50}
                max={260}
                required
                placeholder="cm"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                className="bg-background border border-border rounded-lg px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-foreground/40"
              />
              <input
                type="number"
                min={20}
                max={350}
                required
                placeholder="kg"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                className="bg-background border border-border rounded-lg px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-foreground/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-3 md:gap-6 p-5 items-center">
            <div>
              <p className="text-sm font-semibold">Gender</p>
              <p className="text-xs text-muted-foreground">Used for baseline guidance</p>
            </div>
            <select
              value={formData.gender}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  gender: e.target.value as UserProfileRecord["gender"],
                })
              }
              className="w-full max-w-[180px] bg-background border border-border rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-foreground/40"
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-3 md:gap-6 p-5 items-center">
            <div>
              <p className="text-sm font-semibold">Experience & days</p>
              <p className="text-xs text-muted-foreground">Weekly training frequency</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex rounded-lg border border-border overflow-hidden">
                {FITNESS_LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setFormData({ ...formData, fitnessLevel: level })}
                    className={cn(
                      "px-3 py-2 text-xs font-semibold transition-colors",
                      formData.fitnessLevel === level
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {level}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={7}
                required
                value={formData.workoutDays}
                onChange={(e) => setFormData({ ...formData, workoutDays: e.target.value })}
                className="w-20 bg-background border border-border rounded-lg px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-foreground/40"
                aria-label="Workout days per week"
              />
              <span className="text-xs text-muted-foreground">days / wk</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-3 md:gap-6 p-5 items-start">
            <div>
              <p className="text-sm font-semibold">Primary goals</p>
              <p className="text-xs text-muted-foreground">Select at least one</p>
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
                      "px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors",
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-3 md:gap-6 p-5 items-start">
            <div>
              <p className="text-sm font-semibold">Equipment</p>
              <p className="text-xs text-muted-foreground">Available where you train</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map((item) => {
                const selected = formData.equipment.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem("equipment", item)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors",
                      selected
                        ? "bg-primary border-primary text-primary-foreground"
                        : "bg-background border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-3 md:gap-6 p-5 items-start">
            <div>
              <p className="text-sm font-semibold">Injuries / notes</p>
              <p className="text-xs text-muted-foreground">Optional safety constraints</p>
            </div>
            <textarea
              rows={2}
              value={formData.injuries}
              onChange={(e) => setFormData({ ...formData, injuries: e.target.value })}
              placeholder="e.g. lower back pain, shoulder impingement..."
              className="w-full max-w-md bg-background border border-border rounded-lg px-3.5 py-2 text-sm resize-none focus:outline-none focus:border-foreground/40"
            />
          </div>
        </div>
      </form>
    </div>
  );
}
