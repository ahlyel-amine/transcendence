"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CupIcon } from "@/components/icons/Icons";

interface SettingsLayoutProps {
  children: React.ReactNode;
}

function SettingsLayout({ children }: SettingsLayoutProps) {
  const pathname = usePathname();
  const [activeSegment, setActiveSegment] = useState("Profile");
  const menuItems = [
    { name: "Profile", href: "/dashboard/settings" },
    { name: "Security", href: "/dashboard/settings/security" },
    { name: "Theme", href: "/dashboard/settings/theme" }
  ];

  return (
    <div className="h-full w-full ">
      <div className="w-full h-full mx-auto p-4">
        {/* Header */}
        {/* Segmented Control for Mobile */}
        <div className="md:hidden flex space-x-2 bg-background mb-4">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-4 py-2 font-pixel text-sm text-white hover:bg-[#58406b] ${activeSegment === item.name ? 'bg-[#58406b]' : ''}`}
              onClick={() => setActiveSegment(item.name)}
            >
              {item.name}
            </Link>
          ))}
        </div>
        {/* Grid Layout */}
        <div className="grid md:grid-cols-[280px_1fr] gap-4">
          {/* Navigation Sidebar */}
          <div className={`bg-background  overflow-hidden transition-all duration-200 hidden md:block`}>
            <nav className="p-2 space-y-2">
              {menuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block px-4 py-3 font-pixel text-sm text-white hover:bg-[#58406b]`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
          {/* Content Area */}
          <div className="bg-background p-4 md:p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default SettingsLayout;