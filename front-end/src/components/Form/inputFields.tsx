import React, { FC, useState } from "react";
import './inputFields.css';
import { Eye, EyeOff } from 'lucide-react'; // Importing Lucide icons

interface InputFieldProps {
  id: string;
  type: string;
  placeholder: string;
  value?: string;
  onInput?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}

const InputField: FC<InputFieldProps> = ({
  id,
  type,
  placeholder,
  value,
  onInput,
  className = "",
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
        className={`input-pixelated text-black ${className} pr-10`}
      />
      {type === "password" && (
        <span
          className="absolute right-2 top-1/2 transform -translate-y-1/2 cursor-pointer text-black"
          style={{ right: '35px' }} 
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </span>
      )}
      <div className={`flag-input justify-end ${isAnimated ? "animated" : ""}`}></div>
      {/* <div className={`pixel-border justify-end ${isAnimated ? "animated" : ""}`}></div> */}
    </div>
  );
};

export default InputField;
