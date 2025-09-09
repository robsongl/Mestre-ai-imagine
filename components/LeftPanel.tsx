import React from 'react';
import { Mode, CreateFunction, EditFunction, AspectRatio, UploadedImage } from '../types';
import FunctionCard from './FunctionCard';
import {
    AddRemoveIcon, ComicIcon, ComposeIcon, FreeIcon, HistoryIcon,
    RetouchIcon, SketchIcon, StickerIcon, StyleIcon, TextIcon, UploadIcon, CommercialIcon
} from './icons';

interface LeftPanelProps {
    mode: Mode;
    setMode: (mode: Mode) => void;
    createFunction: CreateFunction;
    setCreateFunction: (func: CreateFunction) => void;
    editFunction: EditFunction;
    setEditFunction: (func: EditFunction) => void;
    prompt: string;
    setPrompt: (prompt: string) => void;
    negativePrompt: string;
    setNegativePrompt: (prompt: string) => void;
    aspectRatio: AspectRatio;
    setAspectRatio: (ratio: AspectRatio) => void;
    uploadedImage1: UploadedImage | null;
    setUploadedImage1: (image: UploadedImage | null) => void;
    uploadedImage2: UploadedImage | null;
    setUploadedImage2: (image: UploadedImage | null) => void;
    onGenerate: () => void;
    isLoading: boolean;
    onHistoryClick: () => void;
}

const createFunctions: { name: CreateFunction, displayName: string, icon: React.ReactNode }[] = [
    { name: 'free', displayName: 'Prompt', icon: <FreeIcon /> },
    { name: 'sticker', displayName: 'Figura', icon: <StickerIcon /> },
    { name: 'text', displayName: 'Logo', icon: <TextIcon /> },
    { name: 'comic', displayName: 'Desenho', icon: <ComicIcon /> },
    { name: 'sketch', displayName: 'Esboço', icon: <SketchIcon /> },
    { name: 'commercial', displayName: 'Comercial', icon: <CommercialIcon /> },
];

const editFunctions: { name: EditFunction, displayName: string, icon: React.ReactNode }[] = [
    { name: 'add-remove', displayName: 'Adicionar', icon: <AddRemoveIcon /> },
    { name: 'retouch', displayName: 'Retoque', icon: <RetouchIcon /> },
    { name: 'style', displayName: 'Estilo', icon: <StyleIcon /> },
    { name: 'compose', displayName: 'Mesclar', icon: <ComposeIcon /> },
];

const aspectRatios: AspectRatio[] = ['1:1', '16:9', '9:16', '4:3'];

const ImageUploader: React.FC<{
    image: UploadedImage | null;
    setImage: (image: UploadedImage | null) => void;
    title: string;
}> = ({ image, setImage, title }) => {
    const inputRef = React.useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = (reader.result as string).split(',')[1];
                setImage({ base64: base64String, mimeType: file.type });
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div
            className="w-full h-32 bg-gray-800 rounded-lg border-2 border-dashed border-gray-600 flex items-center justify-center cursor-pointer hover:border-lime-500 transition-colors"
            onClick={() => inputRef.current?.click()}
        >
            <input type="file" accept="image/*" ref={inputRef} onChange={handleFileChange} className="hidden" />
            {image ? (
                <img src={`data:${image.mimeType};base64,${image.base64}`} alt="Uploaded preview" className="w-full h-full object-contain rounded-lg p-1" />
            ) : (
                <div className="text-center text-gray-400 flex flex-col items-center">
                    <UploadIcon />
                    <p className="text-sm mt-1">{title}</p>
                </div>
            )}
        </div>
    );
};


const LeftPanel: React.FC<LeftPanelProps> = (props) => {
    const {
        mode, setMode, createFunction, setCreateFunction, editFunction, setEditFunction,
        prompt, setPrompt, negativePrompt, setNegativePrompt, aspectRatio, setAspectRatio,
        uploadedImage1, setUploadedImage1, uploadedImage2, setUploadedImage2,
        onGenerate, isLoading, onHistoryClick
    } = props;

    return (
        <div className="left-panel w-full lg:w-[400px] bg-gray-800 text-white p-4 lg:p-6 flex flex-col h-full overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-lime-400">Mestres AI Studio</h1>
                    <p className="text-sm text-gray-400">Gerador profissional de imagens</p>
                </div>
                <button onClick={onHistoryClick} title="Minhas Mídias" className="p-2 rounded-full hover:bg-gray-700 transition-colors">
                    <HistoryIcon />
                </button>
            </div>

            {/* Mode Switcher */}
            <div className="flex bg-gray-900 rounded-lg p-1 mb-6">
                <button onClick={() => setMode(Mode.CREATE)} className={`flex-1 p-2 rounded-md font-semibold transition-colors uppercase ${mode === Mode.CREATE ? 'bg-lime-500 text-gray-900' : 'hover:bg-gray-700'}`}>CRIAR</button>
                <button onClick={() => setMode(Mode.EDIT)} className={`flex-1 p-2 rounded-md font-semibold transition-colors uppercase ${mode === Mode.EDIT ? 'bg-lime-500 text-gray-900' : 'hover:bg-gray-700'}`}>EDITAR</button>
            </div>

            {/* Function Selection */}
            <div className="mb-6">
                <h2 className="text-sm font-semibold text-gray-400 mb-3">Função</h2>
                <div className="grid grid-cols-3 gap-2">
                    {mode === Mode.CREATE ? (
                        createFunctions.map(f => <FunctionCard key={f.name} icon={f.icon} name={f.displayName} isActive={createFunction === f.name} onClick={() => setCreateFunction(f.name)} />)
                    ) : (
                        editFunctions.map(f => <FunctionCard key={f.name} icon={f.icon} name={f.displayName} isActive={editFunction === f.name} onClick={() => setEditFunction(f.name)} />)
                    )}
                </div>
            </div>
            
            {/* Prompt Input */}
            <div className="mb-4">
                <h2 className="text-sm font-semibold text-gray-400 mb-2">Qual a sua ideia:</h2>
                <textarea
                    value={prompt}
                    onChange={e => setPrompt(e.target.value)}
                    placeholder="Ex: Um mestre da IA demitindo 30 empregados..."
                    className="w-full h-24 bg-gray-900 rounded-lg p-3 text-sm border-2 border-gray-700 focus:border-lime-500 focus:ring-0 outline-none transition-colors"
                />
            </div>
            
            {/* Negative Prompt Input (Create Mode Only) */}
            {mode === Mode.CREATE && (
                <div className="mb-6">
                    <h2 className="text-sm font-semibold text-gray-400 mb-2">O que evitar (Prompt Negativo):</h2>
                    <textarea
                        value={negativePrompt}
                        onChange={e => setNegativePrompt(e.target.value)}
                        placeholder="Ex: texto borrado, cores feias, má anatomia"
                        className="w-full h-16 bg-gray-900 rounded-lg p-3 text-sm border-2 border-gray-700 focus:border-lime-500 focus:ring-0 outline-none transition-colors"
                    />
                </div>
            )}

            {/* Mode-specific options */}
            {mode === Mode.CREATE && (
                <div className="mb-6">
                    <h2 className="text-sm font-semibold text-gray-400 mb-3">Proporção</h2>
                    <div className="flex space-x-2">
                        {aspectRatios.map(ratio => (
                            <button
                                key={ratio}
                                onClick={() => setAspectRatio(ratio)}
                                className={`flex-1 p-2 rounded-md text-sm font-semibold transition-colors ${aspectRatio === ratio ? 'bg-lime-500 text-gray-900' : 'bg-gray-700 hover:bg-gray-600'}`}
                            >
                                {ratio}
                            </button>
                        ))}
                    </div>
                </div>
            )}
            
            {mode === Mode.EDIT && (
                <div className="mb-6">
                    <h2 className="text-sm font-semibold text-gray-400 mb-3">Imagens</h2>
                    <div className={`grid gap-4 ${editFunction === 'compose' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                        <ImageUploader image={uploadedImage1} setImage={setUploadedImage1} title="Primeira Imagem" />
                        {editFunction === 'compose' && (
                            <ImageUploader image={uploadedImage2} setImage={setUploadedImage2} title="Segunda Imagem" />
                        )}
                    </div>
                </div>
            )}

            {/* Generate Button */}
            <div className="mt-auto pt-6">
                <button
                    onClick={onGenerate}
                    disabled={isLoading}
                    className="w-full bg-lime-500 text-gray-900 font-bold py-3 px-4 rounded-lg hover:bg-lime-400 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
                >
                    {isLoading ? (
                        <div className="w-6 h-6 border-4 border-gray-800 border-t-transparent rounded-full animate-spin"></div>
                    ) : 'Gerar Imagem'}
                </button>
            </div>
        </div>
    );
};

export default LeftPanel;