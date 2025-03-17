import Link from 'next/link';
import React, { useState, useRef, useEffect } from 'react';
import Notification from './notification';
import { useAuth } from '@/store/authStore';
import { useProfile } from '@/store/profileStore';
import { redirect } from 'next/navigation';

interface ProfileProps {
  className?: string;
}

function Profile({ className = '' }: ProfileProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { logout } = useAuth();
  const {userProfile} = useProfile();

  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    // Attach the event listener
    document.addEventListener('mousedown', handleClickOutside);

    // Cleanup the event listener
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    logout().then(() => {
      redirect('/login');
    });
  };

  return (
    <div className={`md:relative flex space-x-4 ${className}`} ref={profileDropdownRef}>
      <img
        src={userProfile?.avatar || '/placeholder.svg'}
        alt={userProfile?.username || 'User'}
        className="w-10 h-10 md:w-20 md:h-20 border-4 border-foreground md:border-background cursor-pointer"
        onClick={toggleDropdown}
      />
      {isOpen && (
        <div className="absolute right-0 z-10 mt-10 md:mt-20 md:w-40 origin-top-right bg-thunder shadow-lg ring-1 ring-black ring-opacity-5">
          <div className="py-1">
            <Link
              href="/pimpon/settings"
              className="block px-4 py-2 text-sm text-white hover:bg-gray"
              onClick={() => setIsOpen(false)}
            >
              Settings
            </Link>
            <button
              className="block text-red px-4 py-2 text-sm hover:bg-gray"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;