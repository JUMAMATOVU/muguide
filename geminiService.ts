import { GoogleGenAI } from "@google/genai";

export const askCampusAssistant = async (query: string) => {
  try {
    // FIX: Always use mandatory initialization pattern with named apiKey parameter and direct process.env access
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: {
        systemInstruction: "You are Compass Finder Assistant, a helpful guide for university students. You know about campus life, study tips, and local navigation. Be concise, friendly, and helpful.",
        temperature: 0.7,
      },
    });
    // FIX: Using response.text property directly as per Gemini API guidelines
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having trouble connecting to my brain right now. Please try again later!";
  }
};