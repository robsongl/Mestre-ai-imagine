
import React from 'react';
import { ResultPlaceholderIcon, EditActionIcon, DownloadActionIcon } from './icons';

interface RightPanelProps {
  isLoading: boolean;
  generatedImage: string | null;
  error: string | null;
  onEdit: () => void;
  onDownload: () => void;
}

const RightPanel: React.FC<RightPanelProps> = ({ isLoading, generatedImage, error, onEdit, onDownload }) => {
  return (
    <div className="right-panel flex-1 bg-gray-900 p-4 lg:p-8 flex items-center justify-center h-full">
      <div className="w-full h-full max-w-[800px] max-h-[800px] aspect-square relative">
        {!generatedImage && !isLoading && !error && (
          <div id="resultPlaceholder" className="result-placeholder w-full h-full flex flex-col items-center justify-center bg-black/20 rounded-2xl border-2 border-dashed border-gray-700">
            <div className="result-placeholder-icon">
              <ResultPlaceholderIcon />
            </div>
            <div className="text-gray-400 mt-4 font-semibold text-lg">Sua obra de arte aparecerá aqui</div>
          </div>
        )}
        
        {isLoading && (
          <div id="loadingContainer" className="loading-container w-full h-full flex flex-col items-center justify-center bg-black/20 rounded-2xl">
            <div className="loading-spinner w-16 h-16 border-8 border-lime-400 border-t-transparent rounded-full animate-spin"></div>
            <div className="loading-text mt-6 text-xl font-semibold text-gray-200">Gerando sua imagem...</div>
          </div>
        )}
        
        {error && !isLoading && (
            <div className="w-full h-full flex flex-col items-center justify-center bg-red-900/20 text-red-300 rounded-2xl p-8 text-center">
                <h3 className="text-xl font-bold mb-2">Ocorreu um erro</h3>
                <p className="text-sm">{error}</p>
            </div>
        )}

        {generatedImage && !isLoading && (
          <div id="imageContainer" className="image-container w-full h-full group">
            <img id="generatedImage" src={generatedImage} alt="Generated Art" className="generated-image w-full h-full object-contain rounded-2xl" />
            <div className="image-actions absolute bottom-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <button onClick={onEdit} title="Editar" className="action-btn w-10 h-10 flex items-center justify-center bg-gray-800/80 hover:bg-lime-500 rounded-full text-white transition-colors">
                <EditActionIcon />
              </button>
              <button onClick={onDownload} title="Download" className="action-btn w-10 h-10 flex items-center justify-center bg-gray-800/80 hover:bg-lime-500 rounded-full text-white transition-colors">
                <DownloadActionIcon />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RightPanel;
