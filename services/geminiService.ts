
import { GoogleGenAI, Type } from "@google/genai";
import { TaskStatus } from "../types";

export const generateWorkflow = async (prompt: string): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a logical workflow task map for the following goal: "${prompt}". 
               The response must be a structured list of tasks and their connections. 
               Organize them spatially on a 2D plane (x, y coordinates around 0-1000 range).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          nodes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                label: { type: Type.STRING },
                description: { type: Type.STRING },
                x: { type: Type.NUMBER },
                y: { type: Type.NUMBER },
                status: { type: Type.STRING, enum: Object.values(TaskStatus) }
              },
              required: ["id", "label", "description", "x", "y", "status"]
            }
          },
          edges: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                sourceId: { type: Type.STRING },
                targetId: { type: Type.STRING }
              },
              required: ["id", "sourceId", "targetId"]
            }
          }
        },
        required: ["nodes", "edges"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Invalid AI response format");
  }
};
