"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const TIPS = [
  {
    index: "01",
    category: "Nutrition",
    title: "Prioritize protein at every meal",
    description:
      "Aim for 1.6–2.2 g of protein per kg of bodyweight daily to support muscle repair, satiety, and recovery after resistance training.",
  },
  {
    index: "02",
    category: "Recovery",
    title: "Treat sleep as part of the program",
    description:
      "Target 7–9 hours of consistent sleep. Strength adaptation, hormonal balance, and nervous system recovery happen overnight.",
  },
  {
    index: "03",
    category: "Training",
    title: "Apply steady progressive overload",
    description:
      "Gradually add reps, load, or cleaner control over time. Log completed sessions so progression stays measurable, not guesswork.",
  },
  {
    index: "04",
    category: "Hydration",
    title: "Hydrate before training begins",
    description:
      "Even mild dehydration reduces power output and focus. Start the morning with 500 ml of water and sip steadily through sessions.",
  },
  {
    index: "05",
    category: "Conditioning",
    title: "Build an aerobic base with Zone 2",
    description:
      "Accumulate 120–150 minutes per week of steady conversational cardio to improve work capacity and between-set recovery.",
  },
  {
    index: "06",
    category: "Consistency",
    title: "Repeatable effort beats burnout",
    description:
      "Sustainable 80% effort week after week outperforms two weeks of all-out intensity followed by missed training blocks.",
  },
];

export default function TipsPage() {
  return (
    <div className="flex-1 overflow-y-auto px-5 py-8 pb-24 md:px-10 md:pb-12 custom-scrollbar">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Playbook
            </p>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Training Tips
            </h1>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:brightness-95 transition-all self-start sm:self-auto"
          >
            Ask Coach how to apply
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border rounded-2xl overflow-hidden">
          {TIPS.map((tip) => (
            <article
              key={tip.index}
              className="p-6 bg-card flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    {tip.category}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                    {tip.index}
                  </span>
                </div>
                <h2 className="text-lg font-bold leading-snug text-foreground">
                  {tip.title}
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {tip.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
