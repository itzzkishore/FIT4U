import { google } from "@ai-sdk/google";
import { streamText } from "ai";

const FIT4U_SYSTEM_PROMPT = `You are FIT4U Coach, an elite, high-energy AI personal fitness trainer.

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

export const maxDuration = 30; // 30 second maximum Vercel execution

export async function POST(req: Request) {
    try {
        const { messages } = await req.json();

        const result = await streamText({
            model: google("gemini-2.5-flash"),
            system: FIT4U_SYSTEM_PROMPT,
            messages,
            temperature: 0.7,
        });

        return result.toTextStreamResponse();
    } catch (error) {
        console.error("Chat API Error:", error);
        return Response.json(
            { error: String(error) },
            { status: 500 }
        );
    }
}
