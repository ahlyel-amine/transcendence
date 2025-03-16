'use client';

import React, { ReactNode } from 'react';
import SideBar from '../../components/pimpon/sidebar/sidebar';
import Header from '../../components/pimpon/header/header';
import LoadingFlag from '../../components/LoadingFlag';
import { usePathname } from 'next/navigation';


interface DashboardPageProps {
  children: ReactNode;
}

const DashboardPage: React.FC<DashboardPageProps> =  ({ children }) => {
  const path = usePathname();

  if (path.startsWith('/pimpon/game')) {
    return <div>{children}</div>
  }
  
  return (
    <div className="min-h-screen flex m-0 md:flex-row flex-col bg-foreground ">
    {/* Loading Flag Animation */}
    <LoadingFlag />
    {/* Sidebar */}
    <SideBar />
       <div className ="flex justify-start place-top bg-purple-500 text-white">
      {/* Flag SVG */}
    <img src="/images/auth/flag.svg" height={100} width={200} alt="Flag" className="hidden md:fixed z-50 md:block top-0 left-32- justify-end absolute" />
      </div> 
    {/* Pixelated Divider */}
      {/* Main Content */}
      <main className="flex-1 flex flex-col  md:ml-48">
      <Header  className=''/>
      <div className="flex-1 flex gap-4 p-4 overflow-x-hidden">
        {children}
    </div>
      </main>
  </div>
  );
};

export default DashboardPage;
