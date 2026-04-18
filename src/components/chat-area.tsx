"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Dumbbell, Activity, Lightbulb, LineChart, Loader2, AlertTriangle } from "lucide-react";
import { type Message } from "@ai-sdk/react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatAreaProps {
    messages: Message[];
    isLoading: boolean;
    append?: (message: { role: "user"; content: string }) => void;
}

export function ChatArea({ messages, isLoading, append }: ChatAreaProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationError, setGenerationError] = useState<string | null>(null);
    
    // Workout extraction state
    const [extractingId, setExtractingId] = useState<string | null>(null);
    const [extractedId, setExtractedId] = useState<string | null>(null);

    // Auto-scroll to bottom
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
                body: JSON.stringify({ requestNotes: "Build me a new standard plan based on my profile." })
            });

            const data = await res.json();

            if (res.ok) {
                router.push("/workouts");
            } else {
                console.error("Failed to generate workout", data);
                setGenerationError(data.error || "Unknown server error");
                setIsGenerating(false);
            }
        } catch (error: any) {
            console.error("Error calling workout generation", error);
            setGenerationError(error.message || "Network request failed");
            setIsGenerating(false);
        }
    };

    const handleExtractWorkout = async (content: string, id: string) => {
        setExtractingId(id);
        try {
            const res = await fetch("/api/extract-workout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: content })
            });
            if (res.ok) {
                setExtractedId(id);
            } else {
                console.error("Extraction returned non-200", await res.text());
            }
        } catch (error) {
            console.error("Failed to extract workout", error);
        } finally {
            setExtractingId(null);
        }
    };

    return (
        <div className="flex-1 overflow-y-auto py-6 space-y-6" ref={scrollRef}>
            {/* Central container — always centered, never stretches full-width */}
            <div className="max-w-[850px] mx-auto px-4 md:px-6 space-y-6">
            <AnimatePresence initial={false}>
                {messages.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center h-full text-center space-y-6 max-w-2xl mx-auto px-4 mt-8"
                    >
                        <div className="w-24 h-24 bg-primary/20 rounded-3xl flex items-center justify-center animate-float shadow-lg shadow-primary/20 border border-primary/30">
                            <Dumbbell className="w-12 h-12 text-primary" />
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-br from-primary to-accent text-transparent bg-clip-text">
                            Welcome to FIT4U
                        </h2>
                        <p className="text-muted-foreground text-lg md:text-xl max-w-lg">
                            Your personalized AI Fitness Coach. Start by choosing a quick action below or type a message.
                        </p>
                        
                        {generationError && (
                            <div className="w-full bg-destructive/10 border border-destructive/30 rounded-xl p-4 text-left flex items-start gap-4 animate-in fade-in slide-in-from-top-4">
                                <AlertTriangle className="w-6 h-6 text-destructive flex-shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="text-destructive font-bold">Failed to Generate Plan</h4>
                                    <p className="text-destructive/80 text-sm mt-1">{generationError}</p>
                                </div>
                            </div>
                        )}
                        
                        {isGenerating ? (
                             <div className="flex flex-col items-center justify-center p-8 mt-8 bg-secondary/30 rounded-3xl w-full border border-primary/20">
                                <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
                                <h3 className="text-xl font-bold text-foreground">Drafting your perfect plan...</h3>
                                <p className="text-sm text-muted-foreground mt-2">This utilizes advanced AI and physical modeling. It may take up to 30 seconds.</p>
                             </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mt-8">
                                <motion.button
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0 }}
                                    onClick={handleGenerateWorkout}
                                    className="flex flex-col items-start p-5 rounded-2xl bg-primary/10 border border-primary/30 hover:border-primary hover:bg-primary/20 transition-all text-left group relative overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                                    <span className="font-bold text-primary flex items-center text-lg">
                                        <Activity className="w-5 h-5 mr-3" />
                                        Auto-Generate Plan
                                    </span>
                                    <span className="block text-sm text-muted-foreground mt-2 leading-relaxed">Instantly design a structured weekly schedule perfectly mapped to your body and goals.</span>
                                </motion.button>

                                {[
                                    { title: "Nutrition Advice", desc: "What's a good post-workout meal?", icon: Lightbulb },
                                    { title: "Track Progress", desc: "How do I measure muscle growth effectively?", icon: LineChart },
                                    { title: "Form Check", desc: "Explain the proper form for a barbell squat", icon: Dumbbell },
                                ].map((suggestion, i) => (
                                    <motion.button
                                        key={i}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: (i + 1) * 0.1 }}
                                        onClick={() => append && append({ role: "user", content: suggestion.desc })}
                                        className="flex flex-col items-start p-5 rounded-2xl bg-secondary/50 border border-border hover:border-primary/50 hover:bg-secondary transition-all text-left group"
                                    >
                                        <span className="font-semibold text-foreground flex items-center group-hover:text-primary transition-colors">
                                            <suggestion.icon className="w-5 h-5 mr-3 text-primary" />
                                            {suggestion.title}
                                        </span>
                                        <span className="block text-sm text-muted-foreground mt-2">{suggestion.desc}</span>
                                    </motion.button>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}

                {messages.map((message, index) => (
                    <motion.div
                        key={message.id || `msg-${index}`}
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className={`flex w-full ${message.role === "user" ? "justify-end" : "justify-start"
                            }`}
                    >
                        <div className={`flex max-w-[85%] md:max-w-[75%] gap-4 ${message.role === "user" ? "flex-row-reverse" : "flex-row"
                            }`}>
                            {/* Avatar */}
                            <div className="flex-shrink-0 mt-1">
                                {message.role === "user" ? (
                                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground ring-1 ring-border shadow-sm">
                                        <User className="w-5 h-5" />
                                    </div>
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-md shadow-primary/30">
                                        <Dumbbell className="w-5 h-5" />
                                    </div>
                                )}
                            </div>

                            {/* Message Bubble */}
                            <div
                                className={`py-3 px-5 rounded-2xl shadow-sm leading-relaxed overflow-hidden ${message.role === "user"
                                    ? "bg-secondary text-foreground rounded-tr-sm"
                                    : "bg-card border border-border text-card-foreground rounded-tl-sm max-w-none"
                                    }`}
                            >
                                {message.role === "user" ? (
                                    <div className="whitespace-pre-wrap">{message.content}</div>
                                ) : (
                                    <div className="flex flex-col w-full">
                                        <div className="prose prose-sm md:prose-base dark:prose-invert prose-p:leading-relaxed prose-pre:bg-secondary/50 prose-pre:border prose-pre:border-border prose-table:border-collapse prose-th:border prose-th:border-border prose-th:p-2 prose-td:border prose-td:border-border prose-td:p-2 max-w-none">
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                {message.content}
                                            </ReactMarkdown>
                                        </div>
                                        
                                        {/* Auto-detect workouts: require specific structured signals */}
                                        {(() => {
                                            const c = message.content;
                                            // Must contain sets×reps pattern OR multiple Day markers
                                            const hasSetsReps = /\d+\s*[x×]\s*\d+/i.test(c); // e.g. 3x12, 3 x 12
                                            const hasMultipleDays = (c.match(/\bday\s*\d+/gi) || []).length >= 2;
                                            const hasRestPattern = /rest\s*[\d:]+\s*(s|sec|seconds?|min|minutes?)/i.test(c);
                                            // Count how many core workout keywords appear
                                            const keywords = ['sets', 'reps', 'exercise', 'warm.?up', 'cooldown', 'superset'];
                                            const kwCount = keywords.filter(k => new RegExp(k, 'i').test(c)).length;
                                            return (hasSetsReps || hasMultipleDays || hasRestPattern || kwCount >= 2);
                                        })() && (
                                            <div className="mt-4 flex justify-end block">
                                                <button 
                                                    onClick={() => handleExtractWorkout(message.content, message.id)} 
                                                    disabled={extractingId === message.id || extractedId === message.id}
                                                    className={`text-[11px] md:text-xs font-bold flex items-center px-3 py-1.5 rounded-lg transition-colors border ${
                                                        extractedId === message.id 
                                                            ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
                                                            : "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
                                                    }`}
                                                >
                                                    {extractingId === message.id ? (
                                                        <><Loader2 className="w-3 h-3 mr-2 animate-spin" /> SAVING PLAN...</>
                                                    ) : extractedId === message.id ? (
                                                        <><Activity className="w-3 h-3 mr-2" /> PLAN SAVED TO DASHBOARD</>
                                                    ) : (
                                                        <><Dumbbell className="w-3 h-3 mr-2" /> SAVE AS WORKOUT PLAN</>
                                                    )}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ))}

                {isLoading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex w-full justify-start"
                    >
                        <div className="flex max-w-[75%] gap-4 flex-row">
                            <div className="flex-shrink-0 mt-1">
                                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-md shadow-primary/30">
                                    <Dumbbell className="w-5 h-5" />
                                </div>
                            </div>
                            <div className="py-4 px-5 rounded-2xl bg-card border border-border rounded-tl-sm flex items-center space-x-2">
                                <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                                <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
                                <div className="w-2 h-2 rounded-full bg-primary animate-bounce" />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            </div> {/* end max-w-3xl centered wrapper */}
        </div>
    );
}
