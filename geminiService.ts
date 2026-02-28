import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateMockup(
  logoBase64: string,
  mimeType: string,
  productType: string,
  customPrompt: string
): Promise<string> {
  const prompt = `Crea una maqueta de producto fotorrealista y profesional de un(a) ${productType}. 
El logotipo proporcionado debe estar colocado de forma natural y realista en el producto. 
El entorno debe ser profesional, con buena iluminación. 
Instrucciones adicionales: ${customPrompt || "Ninguna"}.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        {
          inlineData: {
            data: logoBase64,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
  });

  if (response.candidates && response.candidates.length > 0) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }

  throw new Error("No se pudo generar la imagen.");
}

export async function editImage(
  imageBase64: string,
  mimeType: string,
  editPrompt: string
): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        {
          inlineData: {
            data: imageBase64,
            mimeType: mimeType,
          },
        },
        {
          text: editPrompt,
        },
      ],
    },
  });

  if (response.candidates && response.candidates.length > 0) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }

  throw new Error("No se pudo editar la imagen.");
}
