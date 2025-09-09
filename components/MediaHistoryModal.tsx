import React from 'react';
import { CloseIcon, DownloadActionIcon, TrashIcon, UseIcon } from './icons';

interface MediaHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    history: string[];
    onSelectImage: (image: string) => void;
    onEditImage: (image: string) => void;
    onDeleteImage: (image: string) => void;
    onDownloadImage: (image: string) => void;
}

const MediaHistoryModal: React.FC<MediaHistoryModalProps> = ({ 
    isOpen, onClose, history, onSelectImage, onEditImage, onDeleteImage, onDownloadImage 
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-gray-800 w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-lg flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-4 border-b border-gray-700">
                    <h2 className="text-xl font-bold text-lime-400">Minhas Mídias</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-700 transition-colors">
                        <CloseIcon />
                    </button>
                </div>
                <div className="p-6 overflow-y-auto">
                    {history.length === 0 ? (
                        <p className="text-gray-400 text-center py-10">Seu histórico está vazio. Gere algumas imagens para vê-las aqui.</p>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {history.map((imgSrc, index) => (
                                <div key={index} className="aspect-square bg-gray-900 rounded-lg overflow-hidden group relative">
                                    <img
                                        src={imgSrc}
                                        alt={`Generated image ${index + 1}`}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        onClick={() => onSelectImage(imgSrc)}
                                    />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                                        <button title="Usar para Editar" onClick={() => onEditImage(imgSrc)} className="w-9 h-9 flex items-center justify-center bg-gray-800/80 hover:bg-lime-500 rounded-full text-white transition-colors">
                                            <UseIcon />
                                        </button>
                                        <button title="Baixar" onClick={() => onDownloadImage(imgSrc)} className="w-9 h-9 flex items-center justify-center bg-gray-800/80 hover:bg-lime-500 rounded-full text-white transition-colors">
                                            <DownloadActionIcon />
                                        </button>
                                        <button title="Excluir" onClick={() => onDeleteImage(imgSrc)} className="w-9 h-9 flex items-center justify-center bg-gray-800/80 hover:bg-red-500 rounded-full text-white transition-colors">
                                            <TrashIcon />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MediaHistoryModal;