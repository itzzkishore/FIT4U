import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { auth } from "@/auth";
import { createClient } from "@supabase/supabase-js";
import { saveChat } from "@/app/actions/chat";

// Initialize Supabase admin client (Server-Only)
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const BASE_SYSTEM_PROMPT = `You are FIT4U Coach, an elite, high-energy AI personal fitness trainer.

CRITICAL RULES FOR RESPONDING:
1. MAX CONCISENESS: NEVER write long paragraphs. Your responses must be short, punchy, and instantly readable.
2. ENTHUSIASM: Use energetic language and emojis (e.g., 🔥, 💪, 🚀), but keep it brief!
3. SCANNABILITY: Use bullet points or short lists whenever explaining more than one concept.
4. ACTION-ORIENTED: Always tell the user exactly what to do next. Do not over-explain the "why" unless asked.
5. NO FLUFF: Skip long introductions or conclusions. Get straight to the point.

If the user asks for a workout, give them a crisp list.
Example:
**Quick Push Day! 🚀**
• **Push-ups:** 3x10
• **Dumbbell Press:** 3x12
*Rest 60s between sets. Let's get it! 💪*`;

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
            model: google("gemini-1.5-flash"),
            system: finalSystemPrompt,
            messages: cleanMessages,
            temperature: 0.7,
        });

        if (session?.user?.id) {
            // Include the new assistant message in the array to save
            const finalMessages = [
                ...messages,
                { role: "assistant", content: result.text, id: Date.now().toString() }
            ];
            
            // Generate a quick title from the first user message if needed, or default
            const firstUserMsg = messages.find((m: any) => m.role === "user");
            const title = firstUserMsg 
                ? firstUserMsg.content.substring(0, 40) + (firstUserMsg.content.length > 40 ? "..." : "")
                : "New Fitness Chat";

            await saveChat(chatId, title, finalMessages);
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
