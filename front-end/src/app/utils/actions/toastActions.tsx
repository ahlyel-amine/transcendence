import { toast, Id } from 'react-toastify';
import PixelToast from '../../../components/toast/pixelToast';
import React from 'react';
import 'react-toastify/dist/ReactToastify.css';

// Show a toast message
export const showToast = (
  message: string,
  type: 'error' | 'warning' | 'success' | 'info',
  delay: number = 3000,
  position: 'top-right' | 'top-center' | 'top-left' | 'bottom-right' | 'bottom-center' | 'bottom-left' = 'top-right',
  closeButton: boolean = false,
  hideProgressBar: boolean = true
): Id => {
  const defaultTitles = {
    error: 'Error',
    warning: 'Warning',
    success: 'Success',
    info: 'Information',
  };

  const toastTitle = defaultTitles[type];

  const toastStyles = {
    error: 'bg-red text-white',
    warning: 'bg-yellow text-black',
    success: 'bg-green text-white',
    info: 'bg-blue text-white',
  };

  const toastId = toast(
    ({ closeToast }) => (
      <PixelToast 
        title={toastTitle} 
        message={message} 
        closeToast={() => {
          toast.dismiss(toastId);
        }}
        type={type}
        style={toastStyles[type]}
      />
    ),
    {
      position,
      autoClose: delay,
      closeButton,
      hideProgressBar,
      bodyClassName: 'w-72 h-28 z-50',
      style: { background: 'transparent', boxShadow: 'none' },
    }
  );
  
  return toastId;
};

// Separate functions for each toast type
export const showErrorToast = (message: string, delay?: number) => showToast(message, 'error', delay = 3000);
export const showWarningToast = (message: string, delay?: number) => showToast(message, 'warning', delay = 3000);
export const showSuccessToast = (message: string, delay?: number) => showToast(message, 'success', delay = 3000);
export const showInfoToast = (message: string, delay?: number) => showToast(message, 'info', delay = 3000);


// Game invitation toast
export const showGameInviteToast = (
  message: string,
  onAccept: () => void,
  onDecline: () => void,
  delay: number = 3000,
): Id => {
  const toastId = toast(
    ({ closeToast }) => (
      <PixelToast 
        title="Game Invitation" 
        message={message}
        closeToast={() => {
          toast.dismiss(toastId);
        }}
        type="info"
        style="bg-purple-500 text-white"
        isGame={true}
        onAccept={onAccept}
        onDecline={onDecline}
      />
    ),
    {
      position: 'top-center',
      autoClose: delay,
      closeButton: false,
      hideProgressBar: true,
      bodyClassName: 'w-72 h-auto z-50',
      style: { background: 'transparent', boxShadow: 'none' },
      draggable: false,
    }
  );
  return toastId;
}