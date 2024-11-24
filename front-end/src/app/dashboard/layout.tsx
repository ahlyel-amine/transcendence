import React, { ReactNode } from 'react';
import Image from 'next/image';

interface DashboardPageProps {
  children: ReactNode;
  title: string;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ title ,children }) => {
  return (
    <div className="h-screen flex flex-col lg:flex-row bg-foreground">
    {/* Sidebar */}
    <aside className="relative w-full lg:w-[10%] bg-background flex flex-col items-center text-foreground py-4 space-y-6 z-10">
      {/* Logo */}
      <div className="text-center">
        <Image src="/images/Logo.svg" alt="Logo" width={96} height={86} />
      </div>

      {/* Navigation */}
      <nav className="flex flex-col space-y-6">
       
      </nav>
    </aside>

    {/* Main Content */}
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-4 bg-foreground border-b border-black">
       <h1 className="text-2xl font-bold">{title}</h1>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-auto flex justify-center items-center p-4 bg-foreground ">
        {children}
      </main>
    </div>
  </div>
  );
};

export default DashboardPage;
