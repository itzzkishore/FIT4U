"use client";

import * as React from "react";
import { useEffect, useState, useMemo } from "react";
import { LogIn, ArrowUpRight, LineChart as LineChartIcon } from "lucide-react";
import { useSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  fetchAllWorkoutPlans,
  fetchProgressLogs,
  type StoredWorkoutPlan,
  type ProgressLogRecord,
} from "@/app/actions/workout";

function buildWeeklyChartData(logs: ProgressLogRecord[]) {
  const days: { label: string; key: string; sessions: number; exercises: number }[] = [];
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString(undefined, { weekday: "short" });
    days.push({ label, key, sessions: 0, exercises: 0 });
  }

  for (const log of logs) {
    const key = new Date(log.log_date).toISOString().slice(0, 10);
    const bucket = days.find((d) => d.key === key);
    if (bucket) {
      bucket.sessions += 1;
      bucket.exercises += log.completed_exercises.length;
    }
  }

  return days;
}

function calculateStreak(logs: ProgressLogRecord[]): number {
  if (logs.length === 0) return 0;
  const uniqueDays = Array.from(
    new Set(logs.map((l) => new Date(l.log_date).toISOString().slice(0, 10)))
  ).sort((a, b) => (a > b ? -1 : 1));

  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  for (const dayStr of uniqueDays) {
    const expected = cursor.toISOString().slice(0, 10);
    if (dayStr === expected) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (streak === 0) {
      // Allow streak to start from yesterday if user hasn't logged yet today
      cursor.setDate(cursor.getDate() - 1);
      if (dayStr === cursor.toISOString().slice(0, 10)) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    } else {
      break;
    }
  }
  return streak;
}

export default function ProgressPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [plans, setPlans] = useState<StoredWorkoutPlan[]>([]);
  const [logs, setLogs] = useState<ProgressLogRecord[]>([]);

  useEffect(() => {
    async function load() {
      if (status === "loading") return;
      if (!session?.user?.id) {
        setIsLoading(false);
        return;
      }

      const [plansRes, logsRes] = await Promise.all([
        fetchAllWorkoutPlans(),
        fetchProgressLogs(),
      ]);

      setPlans(plansRes.plans || []);
      setLogs(logsRes.logs || []);
      setIsLoading(false);
    }

    load();
  }, [session, status]);

  const chartData = useMemo(() => buildWeeklyChartData(logs), [logs]);
  const streakDays = useMemo(() => calculateStreak(logs), [logs]);
  const totalExercisesLogged = useMemo(
    () => logs.reduce((acc, log) => acc + log.completed_exercises.length, 0),
    [logs]
  );

  if (isLoading || status === "loading") {
    return (
      <div className="flex-1 overflow-y-auto px-4 py-8 md:px-10">
        <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
          <div className="h-9 w-48 bg-secondary rounded-lg" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-card border border-border rounded-xl" />
            ))}
          </div>
          <div className="h-72 bg-card border border-border rounded-2xl" />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <LineChartIcon className="w-8 h-8 text-muted-foreground" />
        <h2 className="text-2xl font-bold">Sign in to view progress</h2>
        <p className="text-sm text-muted-foreground max-w-sm">
          Log your completed workouts and track weekly training volume.
        </p>
        <button
          onClick={() => signIn("google", { callbackUrl: "/progress" })}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:brightness-95 transition-all"
        >
          <LogIn className="w-4 h-4" />
          Sign in with Google
        </button>
      </div>
    );
  }

  const latestPlan = plans[0];

  return (
    <div className="flex-1 overflow-y-auto px-5 py-8 pb-24 md:px-10 md:pb-12 custom-scrollbar">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Analytics
            </p>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Progress
            </h1>
          </div>
          <button
            onClick={() => router.push("/workouts")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-card border border-border text-xs font-semibold text-foreground hover:border-foreground/30 transition-colors self-start sm:self-auto"
          >
            Open workout plan
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Sessions logged", value: logs.length },
            { label: "Current streak", value: `${streakDays}d` },
            { label: "Exercises completed", value: totalExercisesLogged },
            {
              label: "Active plan days",
              value: latestPlan ? `${latestPlan.days.length}/wk` : "—",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-4 rounded-xl bg-card border border-border space-y-1"
            >
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </p>
              <p className="text-2xl font-bold text-foreground tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Weekly Activity Chart */}
        <div className="p-5 md:p-6 rounded-2xl bg-card border border-border space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-foreground">
                Last 7 days
              </h2>
              <p className="text-xs text-muted-foreground">
                Completed exercises per day
              </p>
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="hsl(var(--border))"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: "hsl(var(--secondary))", opacity: 0.6 }}
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "hsl(var(--foreground))",
                  }}
                />
                <Bar
                  dataKey="exercises"
                  name="Exercises"
                  fill="#c8f135"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Logs */}
        <div className="space-y-3">
          <h2 className="text-base font-bold text-foreground">Recent sessions</h2>
          {logs.length === 0 ? (
            <div className="p-8 rounded-2xl bg-card border border-border border-dashed text-center space-y-2">
              <p className="text-sm font-medium text-foreground">
                No workouts logged yet
              </p>
              <p className="text-xs text-muted-foreground">
                Go to Workouts and click &ldquo;Mark day complete&rdquo; after a session to start building your streak.
              </p>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl divide-y divide-border overflow-hidden">
              {logs.slice(0, 8).map((log) => (
                <div
                  key={log.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Day {log.day_number ?? "—"} Session
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {log.completed_exercises.length} exercises completed
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {new Date(log.log_date).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
