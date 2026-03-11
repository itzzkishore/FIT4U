"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Dumbbell, ArrowRight, UserCircle, Activity } from "lucide-react";

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [formData, setFormData] = useState({
        name: "",
        age: "",
        gender: "",
        height: "",
        weight: "",
        fitnessLevel: "Beginner",
        goals: [] as string[],
        workoutDays: "3",
        equipment: [] as string[],
        injuries: "",
    });

    const handleNext = () => setStep((s) => Math.min(s + 1, 4));
    const handleBack = () => setStep((s) => Math.max(s - 1, 1));

    const toggleArrayItem = (field: "goals" | "equipment", item: string) => {
        setFormData((prev) => {
            const array = prev[field];
            if (array.includes(item)) {
                return { ...prev, [field]: array.filter((i) => i !== item) };
            } else {
                return { ...prev, [field]: [...array, item] };
            }
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (step < 4) {
            handleNext();
            return;
        }

        setIsSubmitting(true);
        setErrorMsg("");

        try {
            // Import and call the server action dynamically
            const { saveUserProfile } = await import('@/app/actions/profile');
            const result = await saveUserProfile(formData);

            if (result?.error) {
                setErrorMsg(result.error);
                setIsSubmitting(false);
            } else {
                router.push("/");
            }
        } catch (err) {
            console.error("Submission failed", err);
            setErrorMsg("Failed to reach server. Are you logged in?");
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
            {/* Informational Sidebar for Onboarding */}
            <div className="hidden md:flex w-1/3 p-12 bg-card border-r border-border flex-col justify-between">
                <div>
                    <div className="flex items-center mb-12">
                        <div className="bg-primary/20 p-3 rounded-2xl mr-4">
                            <Dumbbell className="w-8 h-8 text-primary" />
                        </div>
                        <h1 className="text-3xl font-bold bg-gradient-to-br from-primary to-accent text-transparent bg-clip-text">
                            FIT4U
                        </h1>
                    </div>
                    <h2 className="text-4xl font-semibold mb-6 leading-tight">
                        Let's build your <br />
                        <span className="text-primary text-5xl">perfect</span> profile.
                    </h2>
                    <p className="text-muted-foreground text-lg leading-relaxed">
                        The more details you provide, the better your AI coach can tailor your workout plans and dietary advice.
                    </p>
                </div>

                {/* Progress Indicators */}
                <div className="space-y-6">
                    {[
                        { num: 1, title: "Basic Info", icon: UserCircle },
                        { num: 2, title: "Body Metrics", icon: Activity },
                        { num: 3, title: "Fitness Goals", icon: Dumbbell },
                        { num: 4, title: "Final Details", icon: ArrowRight },
                    ].map((s) => (
                        <div key={s.num} className={`flex items-center space-x-4 transition-opacity duration-300 ${step >= s.num ? "opacity-100" : "opacity-40"}`}>
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step === s.num ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                                <s.icon className="w-5 h-5" />
                            </div>
                            <span className={`text-lg font-medium ${step === s.num ? "text-foreground" : "text-muted-foreground"}`}>{s.title}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Form Area */}
            <div className="flex-1 flex flex-col justify-center px-6 py-12 md:px-24">
                <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="max-w-xl w-full mx-auto"
                >
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {step === 1 && (
                            <div className="space-y-6">
                                <h3 className="text-3xl font-bold mb-8">Personal Information</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2 text-muted-foreground">Full Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full bg-secondary text-foreground p-4 rounded-xl border border-border focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2 text-muted-foreground">Age</label>
                                        <input
                                            type="number"
                                            required
                                            value={formData.age}
                                            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                                            className="w-full bg-secondary text-foreground p-4 rounded-xl border border-border focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                            placeholder="e.g. 28"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2 text-muted-foreground">Gender</label>
                                        <select
                                            value={formData.gender}
                                            required
                                            onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                            className="w-full bg-secondary text-foreground p-4 rounded-xl border border-border focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all appearance-none"
                                        >
                                            <option value="" disabled>Select Gender</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-6">
                                <h3 className="text-3xl font-bold mb-8">Body Metrics & Level</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2 text-muted-foreground">Height (cm)</label>
                                        <input
                                            type="number"
                                            required
                                            value={formData.height}
                                            onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                                            className="w-full bg-secondary text-foreground p-4 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none"
                                            placeholder="175"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2 text-muted-foreground">Weight (kg)</label>
                                        <input
                                            type="number"
                                            required
                                            value={formData.weight}
                                            onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                                            className="w-full bg-secondary text-foreground p-4 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none"
                                            placeholder="70"
                                        />
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <label className="block text-sm font-medium mb-4 text-muted-foreground">Current Fitness Level</label>
                                    <div className="grid grid-cols-3 gap-4">
                                        {["Beginner", "Intermediate", "Advanced"].map((level) => (
                                            <button
                                                key={level}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, fitnessLevel: level })}
                                                className={`p-4 rounded-xl border font-medium transition-all ${formData.fitnessLevel === level
                                                        ? "border-primary bg-primary/10 text-primary"
                                                        : "border-border bg-secondary text-muted-foreground hover:border-primary/50"
                                                    }`}
                                            >
                                                {level}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-6">
                                <h3 className="text-3xl font-bold mb-8">What are your goals?</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    {["Lose Weight", "Build Muscle", "Improve Endurance", "Get Toned", "Increase Strength", "Flexibility"].map((goal) => (
                                        <button
                                            key={goal}
                                            type="button"
                                            onClick={() => toggleArrayItem("goals", goal)}
                                            className={`p-4 rounded-xl border text-left font-medium transition-all ${formData.goals.includes(goal)
                                                    ? "border-accent bg-accent/10 text-accent"
                                                    : "border-border bg-secondary text-muted-foreground hover:border-accent/50"
                                                }`}
                                        >
                                            {goal}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <div className="space-y-6">
                                <h3 className="text-3xl font-bold mb-8">Final Details</h3>

                                <div>
                                    <label className="block text-sm font-medium mb-4 text-muted-foreground">Available Equipment</label>
                                    <div className="flex flex-wrap gap-3">
                                        {["Dumbbells", "Barbell", "Machines", "Resistance Bands", "Bodyweight Only", "Kettlebells", "Pull-up Bar"].map((eq) => (
                                            <button
                                                key={eq}
                                                type="button"
                                                onClick={() => toggleArrayItem("equipment", eq)}
                                                className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${formData.equipment.includes(eq)
                                                        ? "border-primary bg-primary text-primary-foreground"
                                                        : "border-border bg-secondary text-muted-foreground hover:border-primary/50"
                                                    }`}
                                            >
                                                {eq}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <label className="block text-sm font-medium mb-2 text-muted-foreground">Any Injuries or Medical Conditions?</label>
                                    <textarea
                                        value={formData.injuries}
                                        onChange={(e) => setFormData({ ...formData, injuries: e.target.value })}
                                        rows={3}
                                        className="w-full bg-secondary text-foreground p-4 rounded-xl border border-border focus:ring-2 focus:ring-primary outline-none transition-all resize-none"
                                        placeholder="E.g., lower back pain, knee surgery in 2021... (Leave blank if none)"
                                    />
                                </div>
                            </div>
                        )}

                        {errorMsg && (
                            <div className="p-4 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl text-sm font-medium">
                                {errorMsg}
                            </div>
                        )}

                        {/* Navigation Buttons */}
                        <div className="flex justify-between pt-8 border-t border-border mt-8">
                            {step > 1 ? (
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="px-6 py-3 rounded-xl font-medium text-foreground bg-secondary hover:bg-secondary/80 transition-colors"
                                    disabled={isSubmitting}
                                >
                                    Back
                                </button>
                            ) : (
                                <div /> // Placeholder for space-between
                            )}

                            {step < 4 ? (
                                <button
                                    type="button"
                                    onClick={handleNext}
                                    className="px-8 py-3 rounded-xl font-medium text-primary-foreground bg-primary hover:bg-primary/90 transition-colors flex items-center"
                                >
                                    Continue <ArrowRight className="w-5 h-5 ml-2" />
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-8 py-3 rounded-xl font-medium text-primary-foreground bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity flex items-center shadow-lg shadow-primary/25 disabled:opacity-50"
                                >
                                    {isSubmitting ? "Saving Profile..." : "Complete Profile"}
                                </button>
                            )}
                        </div>
                    </form>
                </motion.div>
            </div>
        </div>
    );
}
