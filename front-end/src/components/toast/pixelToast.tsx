import React from "react";
import Image from "next/image";
import { Close } from "@radix-ui/react-toast";
import {CancelIcon} from "../icons/Icons";


interface PixelToastProps {
  title: string;
  message: string;
  closeToast?: () => void;
  type?: 'error' | 'warning' | 'success' | 'info';
  style: string;
}

const PixelToast: React.FC<PixelToastProps> = ({ title, message, closeToast, type = 'info', style }) => {

  const handleClose = () => {
    if (closeToast) {
      closeToast();
    }
  };



  return (
    <div className='absolute top-5 right-5 w-72 border-4  border-black rounded-md shadow-lg z-50 bg-foreground '>
      {/* Header */}
      <div className={`flex justify-between items-center p-1 bg-orange-500 border-b-4 border-black ${style}`}>
        <span className='text-sm text-black'>{title}</span>
        <div
          className="cursor-pointer"
          onClick={handleClose} 
        >
          <CancelIcon color="background" />
        </div>
      </div>

      {/* Body */}
      <div className="flex items-center p-2 text-black">
        <div className="w-12 h-12 mr-3">
          <Image
            src="/images/toast/info.svg"
            alt={type}
            width={50}
            height={50}
            className={`pixel-image ${type}`}
          />
        </div>
        <span className='text-base break-words'>{message}</span>
      </div>
    </div>
  );
};

export default PixelToast;
