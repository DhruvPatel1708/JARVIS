import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({});

export async function generateGeminiText(input, responseFormat) {
  const response = await genAI.interactions.create({
    model: "gemini-3.5-flash-lite",
    input,
    store: false,
    ...(responseFormat ? { response_format: responseFormat } : {}),
  });

  const text = response.output_text?.trim();
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return text;
}
