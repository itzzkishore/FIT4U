"use client";

import * as React from "react";
import { useEffect, useState, useRef } from "react";
import { motion, animate } from "framer-motion";
import { Settings, Save, AlertCircle, Loader2, User, RefreshCcw, LogIn, Edit2, X } from "lucide-react";
import { useSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { saveUserProfile } from "@/app/actions/profile";
import { createClient } from "@supabase/supabase-js";

// Client-side supabase instance for fetching the existing profile
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // Form State
  const [formData, setFormData] = useState({
    age: "",
    gender: "male",
    height: "",
    weight: "",
    fitnessLevel: "beginner",
    goals: [] as string[],
    workoutDays: "3",
    equipment: [] as string[],
    injuries: "",
  });

  // Original State to revert to when cancelling
  const [originalData, setOriginalData] = useState<typeof formData | null>(null);

  // Load Existing Profile
  useEffect(() => {
    async function loadProfile() {
      if (!session?.user?.id) return;

      try {
        const { data: profile, error } = await supabase
          .from("user_profiles")
          .select("*")
          .eq("user_id", session.user.id)
          .single();

        if (error && error.code !== "PGRST116") throw error;

        if (profile) {
          const loadedData = {
            age: profile.age?.toString() || "",
            gender: profile.gender || "male",
            height: profile.height?.toString() || "",
            weight: profile.weight?.toString() || "",
            fitnessLevel: profile.fitness_level || "beginner",
            goals: profile.goals || [],
            workoutDays: profile.workout_days?.toString() || "3",
            equipment: profile.available_equipment || [],
            injuries: profile.injuries || "",
          };
          setFormData(loadedData);
          setOriginalData(loadedData);
        }
      } catch (err: any) {
        console.error("Failed to load profile:", err);
      } finally {
        setIsLoading(false);
      }
    }

    if (session?.user) {
      loadProfile();
    } else if (status === "unauthenticated") {
        setIsLoading(false);
    }
  }, [session, status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await saveUserProfile(formData);
      if (result.error) throw new Error(result.error);
      
      setOriginalData(formData);
      setSuccess(true);
      setIsEditing(false); // Disable editing on success
      
      // Smoothly animate the scrollable container to the top
      setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' }); // Catch generic window scroll
          document.documentElement.scrollTo({ top: 0, behavior: 'smooth' }); // Catch html scroll

          if (scrollRef.current) {
              // Animate immediate scroll container
              animate(scrollRef.current.scrollTop, 0, {
                  type: "tween",
                  ease: "easeInOut",
                  duration: 0.8,
                  onUpdate: (latest) => {
                      if (scrollRef.current) scrollRef.current.scrollTop = latest;
                  }
              });
          }
      }, 100);

      setTimeout(() => setSuccess(false), 4000);
    } catch (err: any) {
      setError(err.message || "Failed to update settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleGoalToggle = (goal: string) => {
    if (!isEditing) return;
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.includes(goal) 
        ? prev.goals.filter(g => g !== goal)
        : [...prev.goals, goal]
    }));
  };

  const handleEquipmentToggle = (item: string) => {
    if (!isEditing) return;
    setFormData(prev => ({
      ...prev,
      equipment: prev.equipment.includes(item)
        ? prev.equipment.filter(i => i !== item)
        : [...prev.equipment, item]
    }));
  };

  const cancelEditing = () => {
    setIsEditing(false);
    if (originalData) {
        setFormData(originalData);
    }
    setError(null);
  };

  if (isLoading || status === "loading") {
    return (
      <div className="flex-1 w-full p-4 md:p-8">
        <div className="max-w-3xl mx-auto space-y-8 mt-4 animate-pulse">
            <div className="flex flex-col space-y-4">
                <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-secondary rounded-2xl"></div>
                    <div className="h-10 bg-secondary rounded-xl w-64"></div>
                </div>
                <div className="h-5 bg-secondary rounded-lg w-96 max-w-full"></div>
            </div>
            <div className="w-full h-[300px] bg-secondary rounded-3xl"></div>
            <div className="w-full h-[360px] bg-secondary rounded-3xl"></div>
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
                    <User className="w-10 h-10 text-muted-foreground" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Sign In Required</h2>
                <p className="text-muted-foreground mb-8">
                    You must be logged in to view and edit your profile settings.
                </p>
                <button 
                  onClick={() => signIn("google", { callbackUrl: "/settings" })}
                  className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-colors flex items-center"
                >
                    <LogIn className="w-5 h-5 mr-3" /> Sign in with Google
                </button>
             </div>
        </div>
      );
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto w-full p-4 md:p-8 pb-20 md:pb-8 custom-scrollbar">
      <div className="max-w-3xl mx-auto space-y-8 mt-4">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-start justify-between space-y-4 md:space-y-0"
        >
          <div className="flex flex-col space-y-4">
            <div className="flex items-center space-x-3 text-primary">
              <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20">
                <Settings className="w-8 h-8" />
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">Profile Settings</h1>
            </div>
            <p className="text-muted-foreground text-lg max-w-2xl">
              View your physical metrics and training configuration tracking.
            </p>
          </div>

          <div className="flex-shrink-0 pt-2">
              {!isEditing ? (
                  <button 
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="px-6 py-3 bg-secondary text-foreground font-bold rounded-xl hover:bg-secondary/80 transition-colors flex items-center"
                  >
                      <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
                  </button>
              ) : (
                  <button 
                      type="button"
                      onClick={cancelEditing}
                      className="px-6 py-3 bg-destructive/10 text-destructive font-bold rounded-xl hover:bg-destructive/20 transition-colors flex items-center"
                  >
                      <X className="w-4 h-4 mr-2" /> Cancel
                  </button>
              )}
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-8 pb-10">
            {error && (
                <div className="p-4 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl flex items-center">
                    <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 font-medium rounded-xl flex items-center mb-6">
                    <Save className="w-5 h-5 mr-3 flex-shrink-0" />
                    <span>Your profile has been successfully updated!</span>
                </div>
            )}

            <div className={`bg-card border rounded-3xl p-6 shadow-sm space-y-6 transition-all ${isEditing ? 'border-primary/50 ring-1 ring-primary/20' : 'border-border'}`}>
                <div className="flex items-center space-x-2 text-foreground mb-4">
                    <User className={`w-5 h-5 ${isEditing ? 'text-primary' : 'text-muted-foreground'}`} />
                    <h2 className="text-2xl font-bold">Physical Metrics</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Age */}
                  <div className="space-y-2">
                      <label className="text-sm font-semibold text-muted-foreground">Age</label>
                      <input
                          type="number"
                          required min="13" max="100"
                          disabled={!isEditing}
                          className="w-full bg-secondary text-foreground p-3 rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                          value={formData.age}
                          onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      />
                  </div>
                  {/* Gender */}
                  <div className="space-y-2">
                      <label className="text-sm font-semibold text-muted-foreground">Gender</label>
                      <select
                          disabled={!isEditing}
                          className="w-full bg-secondary text-foreground p-3 rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                          value={formData.gender}
                          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      >
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                      </select>
                  </div>
                  {/* Height */}
                  <div className="space-y-2">
                      <label className="text-sm font-semibold text-muted-foreground">Height (cm)</label>
                      <input
                          type="number"
                          required
                          disabled={!isEditing}
                          className="w-full bg-secondary text-foreground p-3 rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                          value={formData.height}
                          onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                      />
                  </div>
                  {/* Weight */}
                  <div className="space-y-2">
                      <label className="text-sm font-semibold text-muted-foreground">Weight (kg)</label>
                      <input
                          type="number"
                          required
                          disabled={!isEditing}
                          className="w-full bg-secondary text-foreground p-3 rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                          value={formData.weight}
                          onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      />
                  </div>
                </div>
            </div>

            <div className={`bg-card border rounded-3xl p-6 shadow-sm space-y-6 transition-all ${isEditing ? 'border-accent/50 ring-1 ring-accent/20' : 'border-border'}`}>
                <div className="flex items-center space-x-2 text-foreground mb-4">
                    <RefreshCcw className={`w-5 h-5 ${isEditing ? 'text-accent' : 'text-muted-foreground'}`} />
                    <h2 className="text-2xl font-bold">Training Configuration</h2>
                </div>

                {/* Workout Days */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-muted-foreground">Preferred Workout Days / Week</label>
                    <input
                        type="number"
                        min="1" max="7"
                        required
                        disabled={!isEditing}
                        className="w-full bg-secondary text-foreground p-3 rounded-xl border border-border focus:border-accent focus:ring-1 focus:ring-accent transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                        value={formData.workoutDays}
                        onChange={(e) => setFormData({ ...formData, workoutDays: e.target.value })}
                    />
                </div>

                {/* Fitness Level */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-muted-foreground">Fitness Level</label>
                    <select
                        disabled={!isEditing}
                        className="w-full bg-secondary text-foreground p-3 rounded-xl border border-border focus:border-accent focus:ring-1 focus:ring-accent transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                        value={formData.fitnessLevel}
                        onChange={(e) => setFormData({ ...formData, fitnessLevel: e.target.value })}
                    >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                    </select>
                </div>

                {/* Main Goals */}
                <div className="space-y-3">
                    <label className="text-sm font-semibold text-muted-foreground">Primary Goals</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {["Lose Fat", "Build Muscle", "Gain Strength", "Endurance", "Mobility"].map(goal => (
                            <button
                                type="button"
                                key={goal}
                                disabled={!isEditing}
                                onClick={() => handleGoalToggle(goal)}
                                className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                                    formData.goals.includes(goal) 
                                        ? `bg-accent/20 border-accent text-accent shadow-sm ${!isEditing && 'opacity-80'}` 
                                        : `bg-secondary border-border text-muted-foreground ${isEditing && 'hover:border-accent/50 hover:bg-secondary/80'} ${!isEditing && 'opacity-50 cursor-not-allowed'}`
                                }`}
                            >
                                {goal}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Equipment */}
                <div className="space-y-3">
                    <label className="text-sm font-semibold text-muted-foreground">Available Equipment</label>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        {["Dumbbells", "Barbell", "Kettlebells", "Resistance Bands", "Machines", "No Equipment"].map(item => (
                            <button
                                type="button"
                                key={item}
                                disabled={!isEditing}
                                onClick={() => handleEquipmentToggle(item)}
                                className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                                    formData.equipment.includes(item) 
                                        ? `bg-primary/20 border-primary text-primary shadow-sm ${!isEditing && 'opacity-80'}` 
                                        : `bg-secondary border-border text-muted-foreground ${isEditing && 'hover:border-primary/50 hover:bg-secondary/80'} ${!isEditing && 'opacity-50 cursor-not-allowed'}`
                                }`}
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Injuries */}
                 <div className="space-y-2">
                    <label className="text-sm font-semibold text-muted-foreground">Injuries / Limitations (Optional)</label>
                    <textarea
                        rows={2}
                        disabled={!isEditing}
                        className="w-full bg-secondary text-foreground p-3 rounded-xl border border-border focus:border-accent focus:ring-1 focus:ring-accent transition-all outline-none resize-none disabled:opacity-60 disabled:cursor-not-allowed"
                        value={formData.injuries}
                        onChange={(e) => setFormData({ ...formData, injuries: e.target.value })}
                        placeholder="e.g. Bad lower back, shoulder pain..."
                    />
                </div>
            </div>

            {isEditing && (
                <motion.button
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isSaving}
                    className="w-full py-4 bg-primary text-primary-foreground font-bold rounded-2xl hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 transition-all flex items-center justify-center disabled:opacity-50"
                >
                    {isSaving ? <Loader2 className="w-5 h-5 mr-3 animate-spin"/> : <Save className="w-5 h-5 mr-3"/>}
                    {isSaving ? "Saving Configuration..." : "Update Settings"}
                </motion.button>
            )}
        </form>

      </div>
    </div>
  )
}
