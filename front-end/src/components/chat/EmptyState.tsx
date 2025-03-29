import React, { ReactNode } from "react";

interface EmptyStateProps {
  message: string;
  buttonText: string;
  onButtonClick: () => void;
  isModalOpen: boolean;
  children?: ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({ 
  message, 
  buttonText, 
  onButtonClick, 
  isModalOpen,
  children 
}) => {
  return (
    <div className="w-full h-full bg-background flex flex-col items-center justify-center">
      <div className="w-full h-full flex flex-col items-center justify-center">
        {!isModalOpen ? (
          <>
            <p className="text-lg text-white/60">{message}</p>
            <button 
              className="mt-4 px-4 py-2 bg-[#58406b] text-white hover:bg-[#6a4c80] transition-colors"
              onClick={onButtonClick}
            >
              {buttonText}
            </button>
          </>
        ) : (
          children
        )}
      </div>
    </div>
  );
};

export default EmptyState;