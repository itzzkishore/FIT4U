"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sidebar } from "@/components/sidebar";
import { LineChart as LucideLineChart, TrendingUp, Flame, Dumbbell, Calendar, Info } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

// Mock Data
const weightData = [
  { name: "Week 1", weight: 75.2 },
  { name: "Week 2", weight: 74.8 },
  { name: "Week 3", weight: 74.5 },
  { name: "Week 4", weight: 74.1 },
  { name: "Week 5", weight: 73.6 },
  { name: "Week 6", weight: 73.0 },
];

const recentWorkouts = [
  { id: 1, name: "Upper Body Power", date: "Today, 8:00 AM", duration: "60m", volume: "12,400 lbs" },
  { id: 2, name: "Lower Body Strength", date: "Yesterday", duration: "65m", volume: "18,200 lbs" },
  { id: 3, name: "Core & HIIT", date: "2 days ago", duration: "35m", volume: "Bodyweight" },
];

export default function ProgressPage() {
  const [activeTab, setActiveTab] = useState("weight");

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-background">
      <div className="hidden md:flex h-full">
        <Sidebar />
      </div>

      <main className="flex-1 overflow-y-auto px-4 py-8 md:px-12 lg:px-24">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center space-x-3 mb-8"
          >
            <div className="bg-primary/20 p-2.5 rounded-xl">
              <LucideLineChart className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Progress Dashboard</h1>
              <p className="text-muted-foreground mt-1">Track your consistency and metrics.</p>
            </div>
          </motion.div>

          {/* Top Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { title: "Current Streak", value: "4 Days", icon: Flame, color: "text-orange-500", bg: "bg-orange-500/10" },
              { title: "Workouts (Month)", value: "12", icon: Dumbbell, color: "text-primary", bg: "bg-primary/10" },
              { title: "Total Minutes", value: "740", icon: Calendar, color: "text-accent", bg: "bg-accent/10" },
              { title: "Weight Change", value: "-2.2 kg", icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" }
            ].map((stat, i) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col justify-between"
              >
                <div className="flex justify-between items-start mb-4">
                  <span className="text-muted-foreground font-medium text-sm">{stat.title}</span>
                  <div className={`p-2 rounded-lg ${stat.bg}`}>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </div>
                <h3 className="text-3xl font-bold">{stat.value}</h3>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
            {/* Chart Area */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-2 bg-card border border-border rounded-3xl p-6 shadow-sm"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold">Body Weight Trend (kg)</h3>
                <div className="flex space-x-2 bg-secondary/50 p-1 rounded-xl">
                  {["weight", "volume", "workouts"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${
                        activeTab === tab 
                          ? "bg-background shadow-sm text-foreground" 
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weightData}>
                    <defs>
                      <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      domain={['dataMin - 1', 'dataMax + 1']}
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => `${val}kg`}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '12px', border: '1px solid hsl(var(--border))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="weight" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorWeight)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Recent Logs Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-card border border-border rounded-3xl p-6 shadow-sm flex flex-col"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Recent Logs</h3>
                <button className="text-sm text-primary hover:underline font-medium">View All</button>
              </div>

              <div className="space-y-4 flex-1">
                {recentWorkouts.map((workout) => (
                  <div key={workout.id} className="p-4 bg-secondary/30 border border-border rounded-2xl flex flex-col space-y-3 transition-colors hover:border-primary/50 cursor-pointer">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold">{workout.name}</h4>
                      <span className="text-xs font-medium text-muted-foreground bg-secondary px-2 py-1 rounded-md">{workout.date}</span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1.5" />
                        {workout.duration}
                      </div>
                      <div className="flex items-center">
                        <Dumbbell className="w-4 h-4 mr-1.5" />
                        {workout.volume}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-start space-x-3 p-4 bg-primary/10 rounded-2xl border border-primary/20">
                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <p className="text-sm text-primary/90 font-medium">
                  Log today's workout to maintain your 4-day streak!
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
