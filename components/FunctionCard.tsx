
import React from 'react';

interface FunctionCardProps {
  icon: React.ReactNode;
  name: string;
  isActive: boolean;
  onClick: () => void;
}

const FunctionCard: React.FC<FunctionCardProps> = ({ icon, name, isActive, onClick }) => {
  const activeClasses = 'bg-lime-900/50 border-lime-400 text-lime-300';
  const inactiveClasses = 'bg-gray-700/50 border-gray-600 hover:border-lime-500 hover:text-white';

  return (
    <div
      onClick={onClick}
      className={`function-card flex flex-col items-center justify-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${isActive ? activeClasses : inactiveClasses}`}
    >
      <div className="icon flex items-center justify-center mb-1.5 opacity-90" aria-hidden="true">
        {icon}
      </div>
      <div className="text-xs font-semibold text-center">{name}</div>
    </div>
  );
};

export default FunctionCard;
