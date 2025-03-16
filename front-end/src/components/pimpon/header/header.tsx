"use client";
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import Profile from '../shared/profile';
import SearchContainer from '../sidebar/search/Searchcontainer';
import UserProfile from '@/types/UserProfile';
import Notification from '../shared/notification';
import { useNotifications } from '@/store/NotificationStore';
import { useProfile } from '@/store/profileStore';
interface HeaderProps {
  className?: string;
} 

export function Header({ className }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const Title = pathname ? pathname.substring(pathname.lastIndexOf('/') + 1).toUpperCase() : '';

  const [_, setSelectedUser] = useState<null | UserProfile>(null);
  const {caliingwebsocket} = useNotifications();
    const {userProfile,fetchUserProfile} = useProfile();

    /**
   * Automatically fetch the profile data when the hook is used, if the data is not already loaded.
   */
useEffect(() => {
  if (!userProfile) {
    fetchUserProfile();
  }
}, [userProfile , fetchUserProfile]);

useEffect(() => {
  let wsNotif: any = null;
  
  const setupWebSocket = async () => {
    wsNotif = await caliingwebsocket();
  };
  
  setupWebSocket();
  
  // Cleanup WebSocket connection on unmount
  return () => {
    if (wsNotif) {
      wsNotif.close();
    }
  };
}, []);

  const handleUserSelect = (user: UserProfile) => {
    setSelectedUser(user);
    console.log("Selected User:", user);
    if (user.username) {
      router.push(new URL(`pimpon/profiles/${user.username}`, window.location.origin).href);
    }
  };
  
  return (
    <header className={`${className} sticky top-0 z-10 flex justify-between items-center  md:p-8 bg-foreground text-white`}>
    {/* Title */}
    <h1 className="hidden md:flex text-2xl md:text-4xl text-background">{Title}</h1>

    {/* Search and Profile */}
    <div className="flex items-center space-x-4">
    <SearchContainer onSelectUser={handleUserSelect} />
    <Notification  />

    <Profile className="hidden md:flex" />
    </div>
  </header>
  );
}

export default Header;