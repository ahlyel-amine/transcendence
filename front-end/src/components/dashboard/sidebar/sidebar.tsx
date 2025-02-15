"use client";
import React from 'react';
import Link from 'next/link';
import Navigation from './navigation';
import { usePathname } from 'next/navigation';
import Profile from '../shared/profile';

function SideBar() {
  const pathname = usePathname();
  const Title = pathname ? pathname.substring(pathname.lastIndexOf('/') + 1).toUpperCase() : '';

  return (
    <aside className="sticky top-0 md:h-screen flex flex-row justify-between  md:flex-col bg-background md:w-20  items-center md:py-4 md:space-y-8">
      {/* Logo */}
      <div className="flex justify-center items-center md:mt-4">
        <Link href="/dashboard/profiles/me">
          <img src="/images/Logo.svg" alt="Logo" className="w-12 h-12 md:w-16 md:h-16" />
        </Link>
      </div>

      {/* Navigation */}
      <Navigation />
  
        {/* Title */}
      <h1 className="flex md:hidden text-2xl md:text-4xl text-foreground">{Title}</h1>

      {/* Mobile Profile */}
      <Profile className="md:hidden flex" />
    </aside>
  );
}

export default SideBar;