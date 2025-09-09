import React, { useState, useEffect } from 'react';
import LeftPanel from './LeftPanel';
import RightPanel from './RightPanel';
import MediaHistoryModal from './MediaHistoryModal';
import { Mode, CreateFunction, EditFunction, AspectRatio, UploadedImage } from '../types';
import { generateImageWithPrompt, editImageWithPrompt, composeImagesWithPrompt } from '../services/geminiService';

const HISTORY_STORAGE_KEY = 'gemini-art-history';

const ImageStudio: React.FC = () => {
    // Core state
    const [mode, setMode] = useState<Mode>(Mode.CREATE);
    const [createFunction, setCreateFunction] = useState<CreateFunction>('free');
    const [editFunction, setEditFunction] = useState<EditFunction>('add-remove');
    const [prompt, setPrompt] = useState<string>('');
    const [negativePrompt, setNegativePrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
    const [uploadedImage1, setUploadedImage1] = useState<UploadedImage | null>(null);
    const [uploadedImage2, setUploadedImage2] = useState<UploadedImage | null>(null);

    // Result state
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    
    // History state
    const [history, setHistory] = useState<string[]>([]);
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState<boolean>(false);

    // Load history from localStorage on initial render
    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
            if (storedHistory) {
                setHistory(JSON.parse(storedHistory));
            }
        } catch (e) {
            console.error("Failed to load history from localStorage:", e);
        }
    }, []);

    // Save history to localStorage whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
        } catch (e) {
            console.error("Failed to save history to localStorage:", e);
        }
    }, [history]);

    const getFullPrompt = (): string => {
        const basePrompt = prompt.trim();
        const userNegative = negativePrompt.trim();
        
        // The detailed logic is now on the backend, but we still combine prompts here.
        // The backend will receive the final combined prompt.
        const fullPrompt = `${basePrompt} | negative prompt: ${userNegative}`;
        return fullPrompt;
      };

    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        
        try {
            let resultImageUrl: string;
            const fullPrompt = getFullPrompt();

            if (mode === Mode.CREATE) {
                if (!prompt) throw new Error("O prompt não pode estar vazio.");
                // Pass the createFunction and aspectRatio to the service
                resultImageUrl = await generateImageWithPrompt(fullPrompt, createFunction, aspectRatio);
            } else { // EDIT mode
                if (!prompt) throw new Error("O prompt não pode estar vazio.");
                if (!uploadedImage1) throw new Error("Por favor, envie uma imagem para editar.");

                if (editFunction === 'compose') {
                    if (!uploadedImage2) throw new Error("Por favor, envie uma segunda imagem para mesclar.");
                    const { imageUrl } = await composeImagesWithPrompt(fullPrompt, editFunction, uploadedImage1, uploadedImage2);
                    resultImageUrl = imageUrl;
                } else {
                    const { imageUrl } = await editImageWithPrompt(fullPrompt, editFunction, uploadedImage1);
                    resultImageUrl = imageUrl;
                }
            }

            setGeneratedImage(resultImageUrl);
            if(resultImageUrl) {
                setHistory(prev => [resultImageUrl, ...prev.filter(img => img !== resultImageUrl)]);
            }

        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownload = (imageUrl: string) => {
        if (imageUrl) {
            const link = document.createElement('a');
            link.href = imageUrl;
            link.download = `mestre-ai-studio-${Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };
    
    const handleEditFromOutput = (imageToEdit: string | null = generatedImage) => {
        if (imageToEdit) {
            // Convert data URL back to UploadedImage
            const [header, base64Data] = imageToEdit.split(',');
            const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
            setUploadedImage1({ base64: base64Data, mimeType });
            setMode(Mode.EDIT);
            setEditFunction('add-remove'); // Default to a common edit function
            setIsHistoryModalOpen(false);
        }
    }
    
    const handleDeleteFromHistory = (imageToDelete: string) => {
        setHistory(prev => prev.filter(img => img !== imageToDelete));
    }

    const handleSelectFromHistory = (image: string) => {
        setGeneratedImage(image);
        setIsHistoryModalOpen(false); // Close modal on selection
    }

    // Reset edit-related state when switching mode to create
    React.useEffect(() => {
        if (mode === Mode.CREATE) {
            setUploadedImage1(null);
            setUploadedImage2(null);
        }
    }, [mode]);


    return (
        <div className="image-studio flex flex-col lg:flex-row h-screen">
            <LeftPanel
                mode={mode}
                setMode={setMode}
                createFunction={createFunction}
                setCreateFunction={setCreateFunction}
                editFunction={editFunction}
                setEditFunction={setEditFunction}
                prompt={prompt}
                setPrompt={setPrompt}
                negativePrompt={negativePrompt}
                setNegativePrompt={setNegativePrompt}
                aspectRatio={aspectRatio}
                setAspectRatio={setAspectRatio}
                uploadedImage1={uploadedImage1}
                setUploadedImage1={setUploadedImage1}
                uploadedImage2={uploadedImage2}
                setUploadedImage2={setUploadedImage2}
                onGenerate={handleGenerate}
                isLoading={isLoading}
                onHistoryClick={() => setIsHistoryModalOpen(true)}
            />
            <RightPanel
                isLoading={isLoading}
                generatedImage={generatedImage}
                error={error}
                onEdit={() => handleEditFromOutput()}
                onDownload={() => generatedImage && handleDownload(generatedImage)}
            />
            {isHistoryModalOpen && <MediaHistoryModal
                isOpen={isHistoryModalOpen}
                onClose={() => setIsHistoryModalOpen(false)}
                history={history}
                onSelectImage={handleSelectFromHistory}
                onEditImage={handleEditFromOutput}
                onDeleteImage={handleDeleteFromHistory}
                onDownloadImage={handleDownload}
            />}
        </div>
    );
};

export default ImageStudio;