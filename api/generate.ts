// api/generate.ts
// This is a Vercel Serverless Function that acts as a secure backend.

import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import type { CreateFunction, EditFunction, UploadedImage, AspectRatio } from '../types';

// This function runs on the server, so we can safely use the API key here.
// Vercel will inject the environment variable.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to construct the full, detailed prompt on the server-side.
const getFullPromptForCreate = (promptData: string, createFunction: CreateFunction): string => {
    const parts = promptData.split('| negative prompt:');
    const basePrompt = parts[0].trim();
    const negativePrompt = (parts[1] || '').trim();

    let finalPrompt: string;

    if (createFunction === 'free') {
      finalPrompt = basePrompt;
    } else {
      const stylePrompts: Record<Exclude<CreateFunction, 'free'>, string> = {
        sticker: `Die-cut sticker of "${basePrompt}", kawaii chibi style, vector art, vibrant colors, white background, smooth illustration`,
        text: `Modern logo design with the text "${basePrompt}", professional typography, vector, minimalist, clean, on a white background`,
        comic: `Dynamic American comic book panel of "${basePrompt}", bold ink lines, vibrant colors, action-packed, dramatic shadows`,
        sketch: `Monochromatic charcoal sketch of "${basePrompt}", hyperrealistic, high contrast, textured paper, masterpiece details. If text is included, render it with impactful professional designer fonts`,
        commercial: `Professional advertisement creative for "${basePrompt}", vibrant commercial photography, studio lighting, clean background, sharp focus, attention-grabbing, designed for social media marketing`,
      };
      finalPrompt = stylePrompts[createFunction];
    }

    finalPrompt += ", masterpiece, 8k resolution, best quality, ultra-detailed";

    const defaultNegativePrompts = "ugly, blurry, bad anatomy, deformed, watermark, signature, poorly drawn hands, poorly drawn feet, poorly drawn face, extra limbs, extra fingers, fewer fingers, disfigured, mutated hands, malformed limbs, fused fingers, too many fingers, long neck";
    
    const combinedNegative = [negativePrompt, defaultNegativePrompts].filter(Boolean).join(', ');
    finalPrompt += ` | negative prompt: ${combinedNegative}`;

    return finalPrompt;
};

// Helper to process multimodal (image + text) responses
const processMultimodalResponse = (response: GenerateContentResponse): { imageUrl: string, textResponse: string | null } => {
    let imageUrl: string | null = null;
    let textResponse: string | null = null;
    
    if (response.candidates && response.candidates[0] && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData && !imageUrl) {
                const base64ImageBytes = part.inlineData.data;
                const mimeType = part.inlineData.mimeType;
                imageUrl = `data:${mimeType};base64,${base64ImageBytes}`;
            } else if (part.text) {
                textResponse = (textResponse ? `${textResponse}\n` : '') + part.text;
            }
        }
    }

    if (!imageUrl) throw new Error("API response did not contain an edited image.");
    return { imageUrl, textResponse };
};


// The main Vercel Edge Function handler
export const POST = async (req: Request) => {
    try {
        if (!process.env.API_KEY) {
            throw new Error("API_KEY environment variable not set.");
        }

        const {
            mode, prompt, createFunction, aspectRatio, editFunction, image1, image2
        } = await req.json() as {
            mode: 'create' | 'edit';
            prompt: string;
            createFunction?: CreateFunction;
            aspectRatio?: AspectRatio;
            editFunction?: EditFunction;
            image1?: UploadedImage;
            image2?: UploadedImage;
        };

        if (mode === 'create') {
            if (!prompt || !createFunction || !aspectRatio) {
                return new Response(JSON.stringify({ error: "Missing parameters for create mode." }), { status: 400 });
            }
            const fullPrompt = getFullPromptForCreate(prompt, createFunction);
            const response = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: fullPrompt,
                config: { numberOfImages: 1, aspectRatio: aspectRatio },
            });
            
            if (response.generatedImages && response.generatedImages.length > 0) {
                const imageUrl = `data:image/png;base64,${response.generatedImages[0].image.imageBytes}`;
                return new Response(JSON.stringify({ imageUrl }), { status: 200 });
            }
            throw new Error("API did not return any images.");

        } else if (mode === 'edit') {
            if (!prompt || !editFunction || !image1) {
                return new Response(JSON.stringify({ error: "Missing parameters for edit mode." }), { status: 400 });
            }

            let apiResponse: GenerateContentResponse;
            const modelConfig = {
                model: 'gemini-2.5-flash-image-preview',
                config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
            };

            if (editFunction === 'compose') {
                if (!image2) return new Response(JSON.stringify({ error: "Second image required for compose." }), { status: 400 });
                apiResponse = await ai.models.generateContent({
                    ...modelConfig,
                    contents: {
                        parts: [
                            { inlineData: { data: image1.base64, mimeType: image1.mimeType } },
                            { inlineData: { data: image2.base64, mimeType: image2.mimeType } },
                            { text: prompt },
                        ],
                    },
                });
            } else {
                apiResponse = await ai.models.generateContent({
                    ...modelConfig,
                    contents: {
                        parts: [
                            { inlineData: { data: image1.base64, mimeType: image1.mimeType } },
                            { text: prompt },
                        ],
                    },
                });
            }
            
            const result = processMultimodalResponse(apiResponse);
            return new Response(JSON.stringify(result), { status: 200 });
        } else {
            return new Response(JSON.stringify({ error: "Invalid mode specified." }), { status: 400 });
        }

    } catch (error) {
        console.error("Error in API function:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
        return new Response(JSON.stringify({ error: errorMessage }), { status: 500 });
    }
};

// Vercel requires a default export for non-Edge runtimes,
// but for Edge (which is default for API routes in App Router),
// named exports like POST are used. This is for compatibility.
export default async function handler(req: any, res: any) {
    if (req.method === 'POST') {
        const response = await POST(req);
        const body = await response.json();
        res.status(response.status).json(body);
    } else {
        res.setHeader('Allow', ['POST']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
}
