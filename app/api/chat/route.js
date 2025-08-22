import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({key: process.env.GEMINI_API_KEY});

export async function POST(req) {
  const body = await req.json();
  const { query } = body;
    const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: JSON.stringify({query}),
  });

  let reply = response.text ? response.text.replace(/\*/g, "") : "";

  return new Response(JSON.stringify({ reply }), {
    headers: { "Content-Type": "application/json" },
  });
}
