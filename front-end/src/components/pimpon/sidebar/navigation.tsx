// Navigation.tsx
import {
  ChatIcon,
  CupIcon,
  GameIcon,
  HomeIcon,
  ActiveIndicator,
} from "@/components/icons/Icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

interface NavLink {
  href: string;
  icon: JSX.Element;
  alt: string;
}

function Navigation() {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;

  const navLinks: NavLink[] = [
    {
      href: "/pimpon/profiles/me",
      icon: (
        <HomeIcon
          width={78}
          height={54}
          color={isActive("/pimpon/profile") ? "foreground" : "orange"}
        />
      ),
      alt: "Home",
    },
    {
      href: "/pimpon/game",
      icon: (
        <GameIcon
          width={78}
          height={54}
          color={isActive("/pimpon/game") ? "foreground" : "orange"}
        />
      ),
      alt: "Game",
    },
    {
      href: "/pimpon/rank",
      icon: (
        <CupIcon
          width={78}
          height={54}
          color={isActive("/cup") ? "foreground" : "orange"}
        />
      ),
      alt: "trophy",
    },
    {
      href: "/pimpon/chat",
      icon: (
        <ChatIcon
          width={78}
          height={54}
          color={isActive("/pimpon/chat") ? "foreground" : "orange"}
        />
      ),
      alt: "Chat",
    },
  ];

  return (
    <div className="flex bottom-0 max-md:fixed flex-row items-center justify-evenly bg-background w-full h-16 border-t-4 border-t-red md:w-40 md:flex-col md:h-full md:border-t-0">
      {navLinks.map(({ href, icon }) => (
        <Link
        key={href}
        href={href}
        className="flex items-center justify-center p-2 h-full w-full z-50  relative"
        >
          {isActive(href) && (
              <ActiveIndicator />
          )}
          <div
            className={`transition duration-300 ease-in-out ${
              isActive(href) ? "text-foreground" : "text-orange"
            }`}
          >
            {icon}
          </div>
        </Link>
      ))}
    </div>
  );
}

export default Navigation;
