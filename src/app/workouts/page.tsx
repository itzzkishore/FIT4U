"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/sidebar";
import { Activity, Calendar, Clock, ChevronDown, CheckCircle2, PlayCircle } from "lucide-react";

// Mock Data for Premium UI Development
const mockWorkoutPlan = {
  title: "Advanced Hypertrophy Split",
  duration: "4 Weeks",
  daysPerWeek: 4,
  days: [
    {
      day: 1,
      name: "Upper Body Power",
      focus: "Chest, Back, Shoulders",
      duration: "60 min",
      exercises: [
        { name: "Barbell Bench Press", sets: 4, reps: "4-6", rest: "3 min", notes: "Heavy compound, focus on explosiveness" },
        { name: "Weighted Pull-ups", sets: 4, reps: "6-8", rest: "2.5 min", notes: "Full range of motion" },
        { name: "Overhead Press", sets: 3, reps: "8-10", rest: "2 min", notes: "Keep core tight" },
      ]
    },
    {
      day: 2,
      name: "Lower Body Strength",
      focus: "Quads, Hamstrings, Calves",
      duration: "65 min",
      exercises: [
        { name: "Barbell Back Squats", sets: 4, reps: "4-6", rest: "3 min", notes: "Below parallel" },
        { name: "Romanian Deadlifts", sets: 3, reps: "8-10", rest: "2 min", notes: "Hinge at the hips" },
        { name: "Leg Press", sets: 3, reps: "10-12", rest: "90 sec", notes: "Continuous tension" },
      ]
    },
    {
      day: 3,
      name: "Rest & Active Recovery",
      focus: "Mobility",
      duration: "30 min",
      exercises: []
    }
  ]
};

export default function WorkoutsPage() {
  const [expandedDay, setExpandedDay] = useState<number | null>(1);

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-background">
      <div className="hidden md:flex h-full">
        <Sidebar />
      </div>

      <main className="flex-1 overflow-y-auto px-4 py-8 md:px-12 lg:px-24">
        {/* Header Section */}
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
                {mockWorkoutPlan.title}
              </p>
            </div>

            <div className="flex gap-4">
              <div className="flex items-center space-x-2 bg-secondary/50 px-4 py-2 rounded-xl border border-border">
                <Calendar className="w-5 h-5 text-accent" />
                <span className="font-medium">{mockWorkoutPlan.daysPerWeek} Days/Week</span>
              </div>
              <div className="flex items-center space-x-2 bg-secondary/50 px-4 py-2 rounded-xl border border-border">
                <Clock className="w-5 h-5 text-primary" />
                <span className="font-medium">{mockWorkoutPlan.duration}</span>
              </div>
            </div>
          </motion.div>

          <div className="h-px bg-border w-full my-8" />

          {/* Days Accordion */}
          <div className="space-y-6">
            {mockWorkoutPlan.days.map((dayPlan, i) => (
              <motion.div 
                key={dayPlan.day}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setExpandedDay(expandedDay === dayPlan.day ? null : dayPlan.day)}
                  className="w-full px-6 py-5 flex items-center justify-between bg-card hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center space-x-6">
                    <div className="flex flex-col items-center justify-center w-14 h-14 rounded-full bg-secondary border border-border text-foreground font-bold text-xl shadow-inner">
                      D{dayPlan.day}
                    </div>
                    <div className="text-left">
                      <h3 className="text-xl font-bold">{dayPlan.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{dayPlan.focus}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-6">
                    <div className="hidden md:flex items-center text-muted-foreground font-medium">
                      <Clock className="w-4 h-4 mr-2" />
                      {dayPlan.duration}
                    </div>
                    <ChevronDown className={`w-6 h-6 text-muted-foreground transition-transform duration-300 ${expandedDay === dayPlan.day ? "rotate-180" : ""}`} />
                  </div>
                </button>

                <AnimatePresence>
                  {expandedDay === dayPlan.day && (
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
                            {dayPlan.exercises.map((ex, idx) => (
                              <div key={idx} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-secondary/30 rounded-xl border border-border hover:border-primary/50 transition-colors group">
                                <div className="flex-1">
                                  <h4 className="font-bold text-lg flex items-center">
                                    <span className="text-primary mr-3 text-sm">{idx + 1}</span>
                                    {ex.name}
                                  </h4>
                                  <p className="text-sm text-muted-foreground mt-1">{ex.notes}</p>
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
                                    <span className="text-lg text-accent">{ex.rest}</span>
                                  </div>
                                  <button className="ml-4 p-3 bg-secondary rounded-full hover:bg-primary hover:text-primary-foreground transition-colors group-hover:shadow-md">
                                    <PlayCircle className="w-5 h-5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                            <div className="mt-6 flex justify-end">
                              <button className="flex items-center px-6 py-3 bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold rounded-xl hover:opacity-90 transition-opacity shadow-lg shadow-primary/25">
                                <CheckCircle2 className="w-5 h-5 mr-2" />
                                Complete Workout
                              </button>
                            </div>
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
      </main>
    </div>
  );
}
