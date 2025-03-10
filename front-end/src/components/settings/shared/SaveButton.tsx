import React from "react";

interface SaveButtonProps {
  text: string;
  onClick?: () => void;
  className?: string;
  disable?: boolean;
}

function SaveButton({ text, onClick, className = "", disable = false }: SaveButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disable}
      className={`overflow-hidden gap-2.5 self-stretch py-4 my-auto border-t-2 border-white border-opacity-30 shadow-[0px_4px_0px_rgba(0,0,0,0.25)]  max-md:px-5 ${className}`}
    >
      {text}
    </button>
  );
}

export default SaveButton;
