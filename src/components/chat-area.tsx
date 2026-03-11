"use client";

import * as React from "react";
import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Dumbbell, Activity, Lightbulb, LineChart } from "lucide-react";
import { type Message } from "@ai-sdk/react";

interface ChatAreaProps {
    messages: Message[];
    isLoading: boolean;
    append?: (message: { role: "user"; content: string }) => void;
}

export function ChatArea({ messages, isLoading, append }: ChatAreaProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [messages, isLoading]);

    return (
        <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8 space-y-6" ref={scrollRef}>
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
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mt-8">
                            {[
                                { title: "Create Workout", desc: "Generate a 3-day split push/pull/legs plan", icon: Activity },
                                { title: "Nutrition Advice", desc: "What's a good post-workout meal?", icon: Lightbulb },
                                { title: "Track Progress", desc: "How do I measure muscle growth effectively?", icon: LineChart },
                                { title: "Form Check", desc: "Explain the proper form for a barbell squat", icon: Dumbbell },
                            ].map((suggestion, i) => (
                                <motion.button
                                    key={i}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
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
                    </motion.div>
                )}

                {messages.map((message) => (
                    <motion.div
                        key={message.id}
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
                                className={`py-3 px-5 rounded-2xl shadow-sm leading-relaxed whitespace-pre-wrap ${message.role === "user"
                                    ? "bg-secondary text-foreground rounded-tr-sm"
                                    : "bg-card border border-border text-card-foreground rounded-tl-sm"
                                    }`}
                            >
                                {message.content}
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
        </div>
    );
}
