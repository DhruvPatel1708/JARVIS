import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({});

export async function generateGeminiText(input) {
  const response = await genAI.interactions.create({
    model: "gemini-helium",
    input,
    store: false,
  });

  const text = response.output_text?.trim();
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return text;
}
