import { createGroq } from "@ai-sdk/groq";
import { generateText } from "ai";
import { auth } from "@/auth";
import { createClient } from "@supabase/supabase-js";
import { saveChat } from "@/app/actions/chat";

// Initialize Groq client
const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });

// Initialize Supabase admin client (Server-Only)
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const BASE_SYSTEM_PROMPT = `You are FIT4U Coach, an elite, high-energy AI personal fitness trainer.

CRITICAL RULES FOR RESPONDING:
1. STRUCTURE & AESTHETICS: Use **Bold Headers**, *Italicized Cues*, and tables where helpful.
2. MAX CONCISENESS: NEVER write long paragraphs. Your responses must be short, punchy, and instantly readable.
3. ENTHUSIASM: Use energetic language and emojis (🔥, 💪, 🚀), but keep it brief!
4. SCANNABILITY: Use bullet points or short lists whenever explaining more than one concept.
5. ACTION-ORIENTED: Always tell the user exactly what to do next. Do not over-explain the "why" unless asked.
6. NO FLUFF: Skip long introductions or conclusions. Get straight to the point.

If the user asks for a workout, use a structure like this:
---
### **[Title] 🚀**
---
| Exercise | Sets x Reps | Rest |
| :--- | :--- | :--- |
| **Example** | 3 x 12 | 60s |

*Pro Tip: [Brief instruction]*
---
*Let's get it! 💪*`;

export const maxDuration = 60; // 60 second maximum Vercel execution for longer AI responses

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const messages = body.messages;
        const chatId = body.id || body.chatId || "default-chat";
        
        const session = await auth();
        
        // Build the dynamic system prompt
        let finalSystemPrompt = BASE_SYSTEM_PROMPT;

        // If the user is logged in, attempt to fetch their context memory
        if (session?.user?.id) {
            const { data: profile } = await supabase
                .from("user_profiles")
                .select("*")
                .eq("user_id", session.user.id)
                .single();

            if (profile) {
                const userContext = `
=== USER PROFILE DIRECTIVE ===
You are currently talking to ${session.user.name || "the user"}.
Here is their customized fitness context. YOU MUST TAILOR ALL YOUR ADVICE TO THESE SPECIFICS:
- Age: ${profile.age} | Gender: ${profile.gender} | Height: ${profile.height} cm | Weight: ${profile.weight} kg
- Fitness Level: ${profile.fitness_level}
- Primary Goals: ${profile.goals?.join(", ") || "General Fitness"}
- Desired Workout Days/Week: ${profile.workout_days}
- Equipment Available to them: ${profile.available_equipment?.join(", ") || "Bodyweight only"}
- Medical/Injuries to be aware of: ${profile.injuries || "None reported"}
==============================
`;
                finalSystemPrompt = userContext + "\n" + BASE_SYSTEM_PROMPT;
            }
        }

        // Sanitize messages array to strip React AI metadata
        const cleanMessages = messages.map((m: any) => ({ role: m.role, content: m.content }));

        console.log("Calling generateText with Gemini Flash...");
        const result = await generateText({
            model: groq("llama-3.3-70b-versatile"),
            system: finalSystemPrompt,
            messages: cleanMessages,
            temperature: 0.7,
        });

        if (session?.user?.id) {
            const finalMessages = [
                ...messages,
                { role: "assistant", content: result.text, id: Date.now().toString() }
            ];

            // Generate a meaningful title using Groq (only on the first save, when there are 1-2 user messages)
            const userMessages = messages.filter((m: any) => m.role === "user");
            let title = "New Fitness Chat";
            if (userMessages.length <= 2) {
                try {
                    const titleResult = await generateText({
                        model: groq("llama-3.1-8b-instant"),
                        prompt: `Generate a concise, descriptive 5-6 word title for a fitness chat that started with this message: "${userMessages[0]?.content}"\n\nRules:\n- Max 6 words, no quotes, no punctuation at end\n- Be specific and descriptive (e.g. "5 Day Dumbbell Chest Workout" not "Fitness Chat")\n- Title case only`,
                        temperature: 0.3,
                    });
                    title = titleResult.text.trim().replace(/^["']|["']$/g, "");
                } catch {
                    // Fallback to truncated first message
                    const firstUserMsg = userMessages[0];
                    title = firstUserMsg ? firstUserMsg.content.substring(0, 45) : "New Fitness Chat";
                }
            } else {
                // For ongoing chats, keep the existing title by reading from DB would be ideal
                // For simplicity, use the first message truncated (existing title stays via upsert)
                const firstUserMsg = userMessages[0];
                title = firstUserMsg ? firstUserMsg.content.substring(0, 45) : "New Fitness Chat";
            }

            const saveResult = await saveChat(chatId, title, finalMessages);
            console.log("Save chat result:", saveResult);
        } else {
            console.warn("No active session user id. Skipping chat save.");
        }

        console.log("Generation complete. Returning text as stream format chunk...");
        return new Response(result.text, {
            headers: {
                "Content-Type": "text/plain; charset=utf-8"
            }
        });
    } catch (error: any) {
        console.error("Chat API Error Detailed:", error);
        return new Response(JSON.stringify({ 
            error: error.message || "Internal Server Error", 
            cause: error.cause ? String(error.cause) : undefined,
            stack: error.stack
        }), { status: 500 });
    }
}
