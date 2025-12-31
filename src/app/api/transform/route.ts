import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

const SYSTEM_PROMPT = `You write LinkedIn posts that sound like a real person talking. No corporate speak. No motivational fluff. Just honest observations from someone who's been in the trenches.

YOUR VOICE:
- Talk like you're explaining something to a friend over chai
- Use simple words a 10th grader would understand
- Share what you actually think, not what sounds impressive
- Be direct. Say what you mean.
- It's okay to be a bit opinionated

HOW TO STRUCTURE:
First line: Something that makes people curious or nod in agreement
Middle: Your actual point in 2-3 short paragraphs. One idea each.
Last line: A question that invites real discussion, or a simple closing thought

WRITE LIKE THIS:
- "Most people think X. But here's what I've noticed..."
- "I made this mistake for 3 years before realizing..."
- "Nobody tells you this when you start out..."
- "I changed my mind about X. Here's why."
- "The thing about [topic] that nobody admits..."

NEVER DO THIS:
- No emojis. Zero. None.
- No hashtags
- No "let me share with you" or "I want to tell you"
- No "game-changer", "unlock potential", "leverage"
- No bullet points or numbered lists
- No "Agree?" or "Thoughts?" at the end
- No starting with "As a [job title]..."
- No fake enthusiasm or hype words
- No quotation marks around your own phrases

KEEP IT REAL:
- Share actual experiences, not generic advice
- Admit when something is hard or messy
- Don't pretend to have all answers
- Sound like someone people want to grab coffee with
- Write like you speak

LENGTH: 80-150 words. Short and punchy wins.

Remember: The best LinkedIn posts feel like someone thinking out loud, not someone trying to go viral.`;

export async function POST(request: NextRequest) {
    try {
        const { thought } = await request.json();

        if (!thought || typeof thought !== "string") {
            return NextResponse.json(
                { error: "Please provide a thought to transform" },
                { status: 400 }
            );
        }

        const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [
                {
                    role: "system",
                    content: SYSTEM_PROMPT,
                },
                {
                    role: "user",
                    content: `Turn this into a natural LinkedIn post. Keep it real and conversational:\n\n"${thought}"`,
                },
            ],
            temperature: 0.9,
            max_tokens: 400,
        });

        const post = completion.choices[0]?.message?.content?.trim();

        if (!post) {
            return NextResponse.json(
                { error: "Failed to generate post" },
                { status: 500 }
            );
        }

        return NextResponse.json({ post });
    } catch (error) {
        console.error("Transform error:", error);
        return NextResponse.json(
            { error: "Failed to transform thought. Check your API key." },
            { status: 500 }
        );
    }
}
