"use client";
import UserProfile from "@/types/UserProfile";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card } from "./Card";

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

  const handleClick = () => {
    if (isLink && profile?.display_name) {
      router.push(new URL(`dashboard/profiles/${profile.display_name}`, window.location.origin).href);
    }
  };

  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-40 h-40",
  };

  return (
    <>
      <Card top={true}
        className={`relative overflow-hidden ${sizeClasses[size]}
          ${showBorder ? borderClassName : ""}
          ${className || ""}`}
        onClick={handleClick}
      >
        <img
          src={profile?.avatar || "/images/avatar.svg"}
          alt="Avatar"
          className="w-full h-full object-cover"
        />
      </Card>
    </>
  );
}

export default Avatar;