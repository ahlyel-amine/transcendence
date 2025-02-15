"use client";
import { usePathname } from 'next/navigation';
import React from 'react';
import Profile from '../shared/profile';
import SearchBar from '../sidebar/search/search';

interface HeaderProps {
  className?: string;
} 

export function Header({ className }: HeaderProps) {
  const pathname = usePathname();
  const Title = pathname ? pathname.substring(pathname.lastIndexOf('/') + 1).toUpperCase() : '';

  return (
    <header className={`${className} sticky top-0 z-10 flex justify-between items-center  md:p-8 bg-foreground text-white`}>
    {/* Title */}
    <h1 className="hidden md:flex text-2xl md:text-4xl text-background">{Title}</h1>

    {/* Search and Profile */}
    <div className="flex items-center space-x-4">
      <SearchBar className='flex justify-center items-center' value="" onChange={() => {}} />
      <Profile className="hidden md:flex" />
    </div>
  </header>
  );
}

export default Header;