"use client";
import React, { FC, useState } from "react";
import {EyeIcon ,CrossEyeIcon} from "../../icons/Icons";

interface InputFieldProps {
  id: string;
  type: string;
  placeholder: string;
  value?: string;
  onInput?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  error?: string;
}

const InputField: FC<InputFieldProps> = ({
  id,
  type,
  placeholder,
  value,
  onInput,
  className = "",
  error = "",
}) => {
  const [isAnimated, setIsAnimated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (onInput) {
      onInput(event);
    }
    setIsAnimated(true);
    setTimeout(() => {
      setIsAnimated(false);
    }, 1000);
  };

  return (
    <div className={`relative mb-2 ${className}`}>
      <input
        id={id}
        type={type === "password" && showPassword ? "text" : type}
        placeholder={placeholder}
        value={value}
        onInput={handleInput}
        className={`input-pixelated text-background ${className} pr-10 ${
          error ? "border-red" : ""
        }`}
      />
      {type === "password" && (
        <span
          className="absolute right-2 top-1/2 transform -translate-y-1/2 cursor-pointer text-background"
          style={{ right: "35px" }}
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? <EyeIcon height={16} width={16} /> : <CrossEyeIcon height={16} width={16} />}
        </span>
      )}
      <div
        className={`flag-input justify-end ${isAnimated ? "animated" : ""}`}
      ></div>
      {error && (
        <p className="text-red text-sm">{error}</p> // Display error message
      )}
    </div>
  );
};

export default InputField;