"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dumbbell,
  Loader2,
  AlertTriangle,
  ArrowUpRight,
  Check,
} from "lucide-react";
import { type Message } from "@ai-sdk/react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean;
  append?: (message: { role: "user"; content: string }) => void;
}

const SUGGESTIONS = [
  {
    label: "Post-workout meal",
    prompt: "Suggest a quick high-protein post-workout meal under 600 calories.",
  },
  {
    label: "Squat form cues",
    prompt: "Give me crisp form cues for a proper barbell back squat.",
  },
  {
    label: "Track muscle growth",
    prompt: "What are the best practical ways to measure muscle growth over 12 weeks?",
  },
];

function isWorkoutMessage(content: string): boolean {
  const hasSetsReps = /\d+\s*[x×]\s*\d+/i.test(content);
  const hasMultipleDays = (content.match(/\bday\s*\d+/gi) || []).length >= 2;
  const hasRestPattern = /rest\s*[\d:]+\s*(s|sec|seconds?|min|minutes?)/i.test(content);
  const keywords = ["sets", "reps", "exercise", "warm.?up", "cooldown", "superset"];
  const kwCount = keywords.filter((k) => new RegExp(k, "i").test(content)).length;
  return hasSetsReps || hasMultipleDays || hasRestPattern || kwCount >= 2;
}

export function ChatArea({ messages, isLoading, append }: ChatAreaProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const [extractingId, setExtractingId] = useState<string | null>(null);
  const [extractedId, setExtractedId] = useState<string | null>(null);
  const [extractError, setExtractError] = useState<string | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isLoading]);

  const handleGenerateWorkout = async () => {
    setIsGenerating(true);
    setGenerationError(null);

    try {
      const res = await fetch("/api/workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestNotes: "Build me a structured weekly plan based on my profile.",
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        router.push("/workouts");
      } else {
        setGenerationError(data.error || "Could not generate a plan right now.");
        setIsGenerating(false);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network request failed.";
      setGenerationError(msg);
      setIsGenerating(false);
    }
  };

  const handleExtractWorkout = async (content: string, id: string) => {
    setExtractingId(id);
    setExtractError(null);
    try {
      const res = await fetch("/api/extract-workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setExtractedId(id);
      } else {
        setExtractError(data.error || "Failed to save workout plan.");
      }
    } catch {
      setExtractError("Network error while saving workout plan.");
    } finally {
      setExtractingId(null);
    }
  };

  const waitingForFirstToken =
    isLoading &&
    (messages.length === 0 ||
      messages[messages.length - 1]?.role === "user");

  return (
    <div
      className="flex-1 overflow-y-auto py-8 pb-6 custom-scrollbar"
      ref={scrollRef}
    >
      <div className="max-w-[1040px] mx-auto px-5 md:px-10 space-y-8">
        <AnimatePresence initial={false}>
          {messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-start justify-center min-h-[58vh] py-8 space-y-8"
            >
              <div className="space-y-4 max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  FIT4U Coach
                </p>
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.06] text-foreground">
                  Train smarter.
                  <br />
                  Build what lasts.
                </h1>
                <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                  Ask for a custom workout, swap exercises around injuries, or
                  generate a complete weekly schedule mapped to your equipment.
                </p>
              </div>

              {generationError && (
                <div className="w-full max-w-xl bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                  <p className="text-sm text-destructive">{generationError}</p>
                </div>
              )}

              {isGenerating ? (
                <div className="w-full max-w-xl flex items-center gap-4 p-5 bg-card rounded-2xl border border-border">
                  <Loader2 className="w-5 h-5 text-foreground animate-spin shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Building your weekly plan...
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Tailoring sets, reps, and rest times to your profile.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="w-full space-y-4">
                  <button
                    onClick={handleGenerateWorkout}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-primary text-primary-foreground text-[15px] font-semibold hover:brightness-95 transition-all cursor-pointer"
                  >
                    <Dumbbell className="w-4 h-4" />
                    Auto-generate weekly plan
                    <ArrowUpRight className="w-4 h-4" />
                  </button>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {SUGGESTIONS.map((item) => (
                      <button
                        key={item.label}
                        onClick={() =>
                          append?.({ role: "user", content: item.prompt })
                        }
                        className="px-4 py-2.5 rounded-full bg-card border border-border text-sm font-medium text-foreground hover:border-foreground/40 hover:bg-secondary/60 transition-colors cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {messages.map((message, index) => {
            const msgId = message.id || `msg-${index}`;
            const isUser = message.role === "user";

            return (
              <motion.div
                key={msgId}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16 }}
                className={isUser ? "flex justify-end" : "w-full"}
              >
                {isUser ? (
                  <div className="max-w-[85%] md:max-w-[70%] px-5 py-3 rounded-2xl rounded-br-sm bg-secondary border border-border/70 text-foreground text-[15.5px] leading-relaxed whitespace-pre-wrap">
                    {message.content}
                  </div>
                ) : (
                  <div className="flex items-start gap-4 w-full">
                    <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0 mt-0.5">
                      <Dumbbell className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="prose prose-base dark:prose-invert max-w-none text-[15.5px] md:text-base leading-relaxed prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-foreground prose-h3:text-xl prose-h3:mt-5 prose-h3:mb-3 prose-p:leading-relaxed prose-p:my-2.5 prose-strong:text-foreground prose-hr:border-border prose-hr:my-5 prose-table:w-full prose-table:border-collapse prose-table:border prose-table:border-border prose-table:rounded-lg prose-thead:bg-secondary prose-th:border prose-th:border-border prose-th:px-4 prose-th:py-2.5 prose-th:text-left prose-th:text-xs prose-th:font-semibold prose-th:uppercase prose-th:tracking-wider prose-th:text-foreground prose-td:border prose-td:border-border prose-td:px-4 prose-td:py-3 prose-td:text-[15px] prose-td:tabular-nums prose-tr:even:bg-secondary/30 prose-pre:bg-card prose-pre:border prose-pre:border-border prose-li:my-1">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {message.content}
                        </ReactMarkdown>
                      </div>

                      {!isLoading && isWorkoutMessage(message.content) && (
                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <button
                            onClick={() =>
                              handleExtractWorkout(message.content, msgId)
                            }
                            disabled={
                              extractingId === msgId || extractedId === msgId
                            }
                            className={
                              extractedId === msgId
                                ? "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-primary text-primary-foreground"
                                : "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-card border border-border text-foreground hover:border-foreground/40 hover:bg-secondary/50 transition-colors cursor-pointer"
                            }
                          >
                            {extractingId === msgId ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Saving plan...
                              </>
                            ) : extractedId === msgId ? (
                              <>
                                <Check className="w-4 h-4" />
                                Saved to Workouts
                              </>
                            ) : (
                              <>
                                <Dumbbell className="w-4 h-4" />
                                Save as workout plan
                              </>
                            )}
                          </button>

                          {extractError && extractingId === null && (
                            <span className="text-sm text-destructive">
                              {extractError}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}

          {waitingForFirstToken && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-4 w-full"
            >
              <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0 animate-pulse">
                <Dumbbell className="w-4 h-4" />
              </div>
              <div className="flex-1 max-w-2xl space-y-3 pt-1">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <span>Coach is drafting your plan</span>
                  <span className="inline-flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.1s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                  </span>
                </div>
                <div className="space-y-2.5">
                  <div className="h-4 w-11/12 rounded-md loading-shimmer" />
                  <div className="h-4 w-4/5 rounded-md loading-shimmer" />
                  <div className="h-4 w-3/5 rounded-md loading-shimmer" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
