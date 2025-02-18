
import { ChatIcon, CupIcon, GameIcon, HomeIcon } from '@/components/icons/Icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';

function Navigation() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <div className="flex bottom-0  max-md:fixed flex-row items-center justify-evenly bg-background w-full h-16 border-t-4 border-t-red md:flex-col  md:w-20 md:h-full md:border-t-0">
      {[
        { href: '/dashboard/profiles/me', icon: <HomeIcon width={40} height={40} color={isActive('/dashboard/profile') ? 'foreground' : 'orange'} />, alt: 'Home' },
        { href: '/dashboard/game', icon: <GameIcon width={40} height={40} color={isActive('/dashboard/game') ? 'foreground' : 'orange'} />, alt: 'Game' },
        { href: '/dashboard/rank', icon: <CupIcon width={40} height={40} color={isActive('/cup') ? 'foreground' : 'orange'} />, alt: 'trophy' },
        { href: '/dashboard/chat', icon: <ChatIcon width={40} height={40} color={isActive('/dashboard/chat') ? 'foreground' : 'orange'} />, alt: 'Chat' },
      ].map(({ href, icon }) => (
        <Link key={href} href={href} className="flex items-center justify-center p-2">
          <div className={`transition duration-300 ease-in-out ${isActive(href) ? 'text-foreground' : 'text-orange'}`}>
            {icon}
          </div>
        </Link>
      ))}
    </div>
  );
}

export default Navigation;