"use client";
import UserProfile from "@/types/UserProfile";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface AvatarProps {
  profile?: UserProfile;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showBorder?: boolean;
  borderClassName?: string;
  isLink?: boolean;
}

function Avatar({
  profile,
  size = "md",
  className,
  showBorder = true,
  borderClassName = "border-2 border-background",
  isLink = true,
}: AvatarProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleClick = () => {
    if (isLink && profile?.display_name) {
      router.push(new URL(`dashboard/profiles/${profile.display_name}`, window.location.origin).href);
    } else {
      setIsModalOpen(true);
    }
  };

  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-28 h-28",
  };

  return (
    <>
      <div
        className={`relative overflow-hidden ${sizeClasses[size]} 
          ${showBorder ? borderClassName : ""}
          ${profile?.user ? "cursor-pointer hover:opacity-90 transition-opacity" : ""} 
          ${className || ""}`}
        onClick={handleClick}
      >
        <img
          src={profile?.avatar || "/images/avatar.svg"}
          alt="Avatar"
          className="w-full h-full object-cover"
        />
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-4 rounded">
            <img
              src={profile?.avatar || "/images/avatar.svg"}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
            <button onClick={() => setIsModalOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}

export default Avatar;