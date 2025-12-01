import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    if (!prompt) return NextResponse.json({ error: "Message is required" }, { status: 400 });

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error("GROQ_API_KEY is missing");

    const groq = new Groq({ apiKey });

    // Set a timeout of 10 seconds for the request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await groq.chat.completions
      .create({
        messages: [{ role: "user", content: prompt }],
        model: "llama-3.3-70b-versatile",
      })
      .finally(() => clearTimeout(timeoutId));

    if (!response.choices || response.choices.length === 0) {
      return NextResponse.json({ error: "AI response failed" }, { status: 500 });
    }

    return NextResponse.json({ reply: response.choices[0]?.message?.content || "" });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
