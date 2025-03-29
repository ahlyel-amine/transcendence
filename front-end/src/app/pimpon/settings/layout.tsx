"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Card } from "@/components/shared/Card";

interface SettingsLayoutProps {
  children: React.ReactNode;
}

function SettingsLayout({ children }: SettingsLayoutProps) {
  const pathname = usePathname();
  const [activeSegment, setActiveSegment] = useState("Profile");
  const menuItems = [
    { name: "Profile", href: "/pimpon/settings" },
    { name: "Security", href: "/pimpon/settings/security" },
    { name: "Game", href: "/pimpon/settings/game" },
    // { name: "Privacy", href: "/pimpon/settings/privacy" },
   

  ];

  return (
    <div className="h-full w-full">
      <div className="w-full h-full mx-auto p-4">
=        {/* Header */}
        <div className="md:hidden flex space-x-2 bg-background mb-4">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-4 py-2 text-sm text-white hover:bg-wine ${activeSegment === item.name ? 'bg-wine' : ''}`}
              onClick={() => setActiveSegment(item.name)}
            >
              {item.name}
            </Link>
          ))}
        </div>
        {/* Grid Layout */}
        <div className="grid md:grid-cols-[434px_1fr] gap-4">
          {/* Navigation Sidebar - Styled with your specifications */}
          <div className="hidden md:flex flex-col bg-background border-t-5 border-t-[rgba(88,64,107,0.67)] shadow-[0px_5px_0px_rgba(255,255,255,0.46)] p-8 gap-6">
            <nav className="flex flex-col items-start gap-6">
              {menuItems.map((item) => (
                <Card 
                  key={item.href}
                  className={`w-full ${pathname === item.href ? 'bg-wine' : 'bg-background'}`}
                >
                  <Link
                    href={item.href}
                    className="block px-4 py-3 text-2xl text-white hover:bg-wisteria transition-colors"
                    onClick={() => setActiveSegment(item.name)}
                  >
                    {item.name}
                  </Link>
                </Card>
              ))}
            </nav>
          </div>
          {/* Content Area */}
          <div className="bg-background p-4 md:p-6 ">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default SettingsLayout;