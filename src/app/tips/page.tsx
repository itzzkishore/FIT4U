"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Lightbulb, Flame, Apple, Heart, Droplets, Moon, Battery, Activity } from "lucide-react"

const tips = [
  {
    category: "Nutrition",
    title: "Prioritize Protein",
    description: "Aim for 1.6-2.2g of protein per kg of bodyweight to support muscle repair and growth, especially after heavy lifting sessions.",
    icon: Apple,
    color: "text-red-500",
    bg: "bg-red-500/10",
    border: "border-red-500/20"
  },
  {
    category: "Recovery",
    title: "Sleep is the Ultimate PED",
    description: "Your muscles grow when you sleep, not when you train. Target 7-9 hours of quality sleep to optimize hormones and CNS recovery.",
    icon: Moon,
    color: "text-indigo-500",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/20"
  },
  {
    category: "Training",
    title: "Progressive Overload",
    description: "To force adaptation, you must gradually increase the weight, reps, or volume over time. Keep a training log to ensure you're doing more than last month.",
    icon: Flame,
    color: "text-orange-500",
    bg: "bg-orange-500/10",
    border: "border-orange-500/20"
  },
  {
    category: "Hydration",
    title: "Drink Before You're Thirsty",
    description: "Even a 2% drop in hydration can negatively impact performance. Drink 500ml of water right when you wake up to kickstart your metabolism.",
    icon: Droplets,
    color: "text-cyan-500",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20"
  },
  {
    category: "Cardio",
    title: "Zone 2 for Longevity",
    description: "150 minutes a week of low-intensity \"Zone 2\" cardio builds your aerobic base, improves mitochondrial function, and accelerates heavy lifting recovery.",
    icon: Heart,
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20"
  },
  {
    category: "Mindset",
    title: "Consistency > Intensity",
    description: "Going 80% effort for 12 months will yield vastly superior results compared to going 100% effort for 2 weeks and quitting.",
    icon: Battery,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20"
  }
];

export default function TipsPage() {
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
              <Lightbulb className="w-8 h-8" />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">Fitness Tips</h1>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Science-backed strategies to optimize your training, dial in your nutrition, and accelerate your recovery.
          </p>
        </motion.div>

        {/* Tip Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
          {tips.map((tip, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-6 rounded-3xl bg-card border hover:border-accent hover:shadow-lg hover:shadow-accent/5 transition-all duration-300 group flex flex-col h-full relative overflow-hidden`}
            >
              {/* Decorative background flare */}
              <div className={`absolute -right-12 -top-12 w-32 h-32 rounded-full ${tip.bg} blur-3xl opacity-50 group-hover:opacity-100 transition-opacity duration-500`} />
              
              <div className="flex items-center justify-between mb-4 relative z-10">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {tip.category}
                </span>
                <div className={`p-2 rounded-xl ${tip.bg} ${tip.border} border`}>
                  <tip.icon className={`w-5 h-5 ${tip.color}`} />
                </div>
              </div>
              
              <h3 className="text-xl font-bold mb-3 text-foreground relative z-10">{tip.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed relative z-10 flex-1">
                {tip.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Bottom Call to Action */}
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="w-full mt-12 p-8 rounded-3xl bg-gradient-to-br from-primary/20 via-primary/5 to-accent/10 border border-primary/20 flex flex-col md:flex-row items-center justify-between gap-6"
        >
            <div>
                <h3 className="text-2xl font-bold mb-2 flex items-center">
                    <Activity className="w-6 h-6 mr-3 text-primary" />
                    Put these into practice
                </h3>
                <p className="text-muted-foreground">Hop over to the chat to ask your coach how to apply these specifically to your program.</p>
            </div>
        </motion.div>
      </div>
    </div>
  )
}
