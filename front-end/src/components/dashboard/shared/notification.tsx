import {NotificationIcon} from '@/components/icons/Icons';
import React from 'react';

interface NotificationProps {
    className?: string;
}
function Notification({ className = ''}: NotificationProps) {
  return (
    <div className={`relative flex justify-center items-center ${className}`}>
      <NotificationIcon width={50} height={50} className='md:fill-background fill-foreground' />
    </div>
  );
}

export default Notification
// 