import { toast, Id } from 'react-toastify';
import PixelToast from '../../components/toast/pixelToast';
import React from 'react';
import 'react-toastify/dist/ReactToastify.css';

// Base function to show the toast component
export const showToast = (
  message: string,
  type: 'error' | 'warning' | 'success' | 'info',
  delay: number = 5000 // Default delay of 5000ms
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
      position: 'top-right',
      autoClose: delay,
      closeButton: false,
      hideProgressBar: true,
      bodyClassName: ' w-72 h-28 z-50',
      style: { background: 'transparent', boxShadow: 'none' },
    }
  );
  
  console.log('this bg color is', toastStyles[type]);
  console.log('Toast shown with ID:', toastId);
  return toastId;
};

// Separate functions for each toast type
export const showErrorToast = (message: string, delay?: number) => showToast(message, 'error', delay);
export const showWarningToast = (message: string, delay?: number) => showToast(message, 'warning', delay);
export const showSuccessToast = (message: string, delay?: number) => showToast(message, 'success', delay);
export const showInfoToast = (message: string, delay?: number) => showToast(message, 'info', delay);
