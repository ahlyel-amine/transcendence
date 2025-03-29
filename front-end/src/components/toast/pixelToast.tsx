import React from "react";
import Image from "next/image";
import {CancelIcon} from "../icons/Icons";


interface PixelToastProps {
  title: string;
  message: string;
  closeToast?: () => void;
  type?: 'error' | 'warning' | 'success' | 'info';
  style: string;
  isGame?: boolean;
  onAccept?: () => void;
  onDecline?: () => void;
}

const PixelToast: React.FC<PixelToastProps> = ({ 
  title, 
  message, 
  closeToast, 
  type = 'info', 
  style,
  isGame = false,
  onAccept,
  onDecline
}) => {

  const handleClose = () => {
    if (closeToast) {
      closeToast();
    }
  };

  const handleAccept = () => {
    if (onAccept) {
      onAccept();
    }
    if (closeToast) {
      closeToast();
    }
  };

  const handleDecline = () => {
    if (onDecline) {
      onDecline();
    }
    if (closeToast) {
      closeToast();
    }
  };
  console.log("Gggggg");

  return (
    <div className=' top-5 right-5 w-72 border-4  border-black rounded-md shadow-lg z-50 bg-foreground '>
      {/* Header */}
      <div className={`flex justify-between items-center p-1 ${isGame ? "bg-orange" : " " }  border-b-4 border-black ${style}`}>
        <span className='text-sm text-black'>{title}</span>
        {!isGame && (
          <div
            className="cursor-pointer"
            onClick={handleClose} 
          >
            <CancelIcon color="background" />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex items-center p-2 text-black">
        <div className="w-12 h-12 mr-3">
          <Image
            src={ `/images/toast/info.svg`}
            alt={isGame ? "game" : type}
            width={50}
            height={50}
            className={`${isGame ? "game" : type}`}
          />
        </div>
        <span className='text-base break-words'>{message}</span>
      </div>
      
      {/* Game invite buttons */}
      {isGame && (
        <div className="flex justify-between p-2 border-t-4 border-black">
          <button 
            onClick={handleAccept}
            className="px-4 py-1 bg-green border-2 border-black rounded-md hover:bg-green-600 text-black"
          >
            Accept
          </button>
          <button 
            onClick={handleDecline}
            className="px-4 py-1 bg-red border-2 border-black rounded-md hover:bg-red-600 text-black"
          >
            Decline
          </button>
        </div>
      )}
    </div>
  );
};

export default PixelToast;