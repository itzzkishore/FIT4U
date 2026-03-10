"use client";

import * as React from "react";
import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Dumbbell } from "lucide-react";
import { type Message } from "@ai-sdk/react";

interface ChatAreaProps {
    messages: Message[];
    isLoading: boolean;
}

export function ChatArea({ messages, isLoading }: ChatAreaProps) {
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
                        className="flex flex-col items-center justify-center h-full text-center space-y-6 max-w-lg mx-auto"
                    >
                        <div className="w-20 h-20 bg-primary/20 rounded-3xl flex items-center justify-center animate-float shadow-lg shadow-primary/20">
                            <Dumbbell className="w-10 h-10 text-primary" />
                        </div>
                        <h2 className="text-3xl font-bold bg-gradient-to-br from-primary to-accent text-transparent bg-clip-text">
                            Welcome to FIT4U
                        </h2>
                        <p className="text-muted-foreground text-lg">
                            I am your AI Personal Trainer. Ask me to generate a workout plan, explain an exercise, or track your fitness goals.
                        </p>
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
