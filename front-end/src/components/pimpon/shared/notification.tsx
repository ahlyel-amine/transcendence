"use client";

import { useRef, useEffect, useState } from "react";
import { NotificationIcon } from '@/components/icons/Icons';
import { ScrollableContents } from "@/components/shared/ScrolContents";
import { useNotifications } from "@/store/NotificationStore";
import { Card } from "@/components/shared/Card";
import moment from "moment";
interface NotificationProps {
  className?: string;
}

function Notification({ className = '' }: NotificationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const {
    notifications,
    unreadCount,
    markAllAsRead,
    markAsRead,
    fetchNotifications
  } = useNotifications();

  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleDropdown = async () => {
    setIsOpen(prev => !prev);
    
    if (!isOpen) {
      setIsLoading(true);
      setError(null);
      
      try {
        const result = await fetchNotifications();
        if (!result?.success && result?.error) {
          setError(result.error);
        }
      } catch (err) {
        setError("Failed to load notifications");
        console.error("Error fetching notifications:", err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const closeDropdown = () => setIsOpen(false);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        closeDropdown();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div className="relative">
        <div onClick={toggleDropdown} className="cursor-pointer">
          <NotificationIcon width={50} height={50} className="md:fill-background fill-foreground" />
        </div>
        {unreadCount > 0 && (
          <div className="absolute -top-1 -right-1 bg-orange text-white text-xs font-pixel w-5 h-5 flex items-center justify-center">
            {unreadCount}
          </div>
        )}
      </div>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-wisteria border border-thunder shadow-lg z-50">
          <div className="flex items-center justify-between p-4 border-b border-thunder">
            <h3 className="font-pixel text-sm text-white">Notifications</h3>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} className="font-pixel text-xs text-[#73b06f] hover:underline">
                Mark all as read
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="p-8 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-[#73b06f] border-t-transparent animate-spin"></div>
            </div>
          ) : error ? (
            <div className="p-6 text-center">
              <p className="font-pixel text-sm text-red-400">{error}</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-6 text-center">
              <p className="font-pixel text-sm text-white/60">No notifications</p>
            </div>
          ) : (
            <ScrollableContents className="max-h-[400px] scrollbar-thin scrollbar-thumb-wine scrollbar-track-transparent">
              <div className="py-2">
                {notifications.map((notification) => (
                  <Card top
                    key={notification.id + notification.created_at}
                    className={`p-4 border-b border-thunder last:border-b-0 hover:bg-[#3d3048] ${
                      notification.read ? "opacity-60" : ""
                    }`}
                    onClick={() => !notification.read && markAsRead(notification.id)}
                  >
                    <div className="flex flex-col space-y-2">
                      <div className="flex justify-between items-start">
                        <h4 className="font-pixel text-sm text-white font-bold">
                          {notification.title}
                          {!notification.read && (
                            <span className="inline-block w-2 h-2 bg-orange rounded-full ml-2"></span>
                          )}
                        </h4>
                        <span className="font-pixel text-xs text-white/40 whitespace-nowrap ml-2">
                          { moment(notification.created_at).fromNow() }
                        </span>
                      </div>
                      <p className="font-pixel text-xs text-white/80 line-clamp-2">
                        {notification.message}
                      </p>
                      {notification.message.length > 100 && (
                        <button className="font-pixel text-xs text-[#73b06f] hover:underline self-end">
                          Read more
                        </button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </ScrollableContents>
          )}
        </div>
      )}
    </div>
  );
}

export default Notification;