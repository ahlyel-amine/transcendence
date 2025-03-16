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
          console.log('Closing toast with ID:', toastId);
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
  
  console.log('this bg color is', toastStyles[type]);
  console.log('Toast shown with ID:', toastId);
  return toastId;
};

// Separate functions for each toast type
export const showErrorToast = (message: string, delay?: number) => showToast(message, 'error', delay = 3000);
export const showWarningToast = (message: string, delay?: number) => showToast(message, 'warning', delay = 3000);
export const showSuccessToast = (message: string, delay?: number) => showToast(message, 'success', delay = 3000);
export const showInfoToast = (message: string, delay?: number) => showToast(message, 'info', delay = 3000);
