"use client";
import React from "react";


interface AuthButtonProps {
  label: string;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";

}

const AuthButton: React.FC<AuthButtonProps> = ({
  label,
  className = "",
  disabled = false,
  type = "button",

}) => {

  return (
      <div className="w-full max-w-xs">
        <button
          disabled={disabled}
          type={type}
          className={`w-full md:text-2xl h-16 py-2 text-background block border-b-8 ${className} ${
            disabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {label}
        </button>
      </div>
    );
  };

export default AuthButton;