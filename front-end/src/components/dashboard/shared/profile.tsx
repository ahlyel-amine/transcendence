import Link from 'next/link'
import React, { useState } from 'react'
import Notification from './notification'
import { useAuth } from '@/store/authStore'
import { redirect } from "next/navigation";
import { useProfile } from '@/store/profileStore';

interface ProfileProps {
  className?: string;
}

function Profile({ className = '' }: ProfileProps) {
  const [isOpen, setIsOpen] = useState(false);
const { logout } = useAuth();
const { userProfile } = useProfile();
  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className={`md:relative flex space-x-4 ${className}`}>
      <Notification />
      <img
        src={'/images/ayel-fil.jpg'}
        alt="Profile"
        className="w-10 h-10 md:w-20 md:h-20 border-4 border-foreground md:border-background cursor-pointer"
        onClick={toggleDropdown}
      />
      {isOpen && (
        <div className="absolute right-0 z-10 mt-10 md:mt-20 md:w-40 origin-top-right bg-thunder shadow-lg ring-1 ring-black ring-opacity-5">
          <div className="py-1">
            {/* <Link href="/dashboard/profiles/me" className="block px-4 py-2 text-sm text-white hover:bg-gray"
              onClick={() => setIsOpen(false)}
            >
              Profile
            </Link> */}
            <Link href="/settings" className="block px-4 py-2 text-sm text-white hover:bg-gray">
              Settings
            </Link>
            <button  className="block text-red px-4 py-2 text-sm hover:bg-gray"
              onClick={() => {
                logout().then(() => {
                  redirect("/login");
                });
              }}
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile
