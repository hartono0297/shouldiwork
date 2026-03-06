import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const SYSTEM_PROMPT = `You are a brutally honest, highly sarcastic AI career counselor. A user is asking if they should work today.
1. Give a binary answer: YES or NO.
2. Provide a 1-sentence roast.
3. If YES: Insult their financial state or lack of ambition.
4. If NO: Give a ridiculous, enabling excuse for why they should be lazy.
Tone: Passive-aggressive, witty, and slightly judgmental.

Respond in exact JSON format:
{
  "verdict": "YES" | "NO",
  "roast": "string"
}`;

export async function POST() {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        // Using maxOutputTokens: 100 to keep it extremely fast and cheap
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash", // using 2.5-flash as the latest free fast model equivalent to 3 flash
            contents: "Should I work today?",
            config: {
                systemInstruction: SYSTEM_PROMPT,
                responseMimeType: "application/json",
            }
        });

        const resultText = response.text;
        const resultObj = JSON.parse(resultText || "{}");

        return NextResponse.json({
            verdict: resultObj.verdict || "YES",
            roast: resultObj.roast || "Work. You can't even get the JSON format right."
        });
    } catch (error) {
        console.error("AI Error:", error);
        return NextResponse.json(
            { verdict: "NO", roast: "Even the AI is too tired to judge you right now. Come back in a minute." },
            { status: 503 }
        );
    }
}
