// services/geminiService.ts

import { AspectRatio, CreateFunction, EditFunction, UploadedImage } from '../types';

/**
 * Interface for the request body sent to our secure API endpoint.
 */
interface ApiRequestBody {
    mode: 'create' | 'edit';
    prompt: string;
    createFunction?: CreateFunction;
    aspectRatio?: AspectRatio;
    editFunction?: EditFunction;
    image1?: UploadedImage;
    image2?: UploadedImage;
}

/**
 * Generic function to call our backend API endpoint.
 * This function runs in the browser. It sends the user's request to our
 * own serverless function, which will then securely call the Gemini API.
 * @param body The request details.
 * @returns A promise that resolves to the API response (e.g., an image URL).
 */
const callApi = async (body: ApiRequestBody): Promise<any> => {
    const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Falha na comunicação com o servidor.');
    }

    return response.json();
};

/**
 * Generates an image by sending a request to our backend endpoint.
 */
export const generateImageWithPrompt = async (prompt: string, createFunction: CreateFunction, aspectRatio: AspectRatio): Promise<string> => {
    const response = await callApi({
        mode: 'create',
        prompt,
        createFunction,
        aspectRatio,
    });
    return response.imageUrl;
};

/**
 * Edits an image by sending a request to our backend endpoint.
 */
export const editImageWithPrompt = async (prompt: string, editFunction: EditFunction, image: UploadedImage): Promise<{ imageUrl: string, textResponse: string | null }> => {
    return callApi({
        mode: 'edit',
        prompt,
        editFunction,
        image1: image,
    });
};

/**
 * Composes two images by sending a request to our backend endpoint.
 */
export const composeImagesWithPrompt = async (prompt: string, editFunction: EditFunction, image1: UploadedImage, image2: UploadedImage): Promise<{ imageUrl: string, textResponse: string | null }> => {
    return callApi({
        mode: 'edit',
        prompt,
        editFunction,
        image1,
        image2,
    });
};
