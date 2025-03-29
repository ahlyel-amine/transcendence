"use client";
import UserProfile from "@/types/UserProfile";
import { useRouter } from "next/navigation";
import { Card } from "./Card";
import { useProfile } from "@/store/profileStore";

interface AvatarProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showBorder?: boolean;
  borderClassName?: string;
  isLink?: boolean;
  username?: string;
  avatar?: string;
  top?: boolean;
}

function Avatar({
  size = "md",
  className,
  showBorder = true,
  borderClassName = "border-2 border-background",
  isLink = false,
  username,
  avatar,
  top = true,
}: AvatarProps) {
  const router = useRouter();
  const { userProfile } = useProfile();

  if(!avatar)
  {
     avatar = "/media/avatars/default.jpg";
  }
  const handleClick = () => {
    if (isLink && username) {
      router.push(new URL(`pimpon/profiles/${username}`, window.location.origin).href);
    }
  };

  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-14 h-14",
    lg: "w-16 h-16",
    xl: "w-40 h-40",
  };

  return (
    <>
      <Card top={top}
        className={`relative  overflow-hidden ${sizeClasses[size]}
          ${showBorder ? borderClassName : ""}
          ${className || ""}`}
        onClick={handleClick}
      >
        <img
          src={avatar || "/media/avatars/default.jpg"}
          alt="Avatar"
          className="w-full h-full object-cover"
        />
      </Card>
    </>
  );
}

export default Avatar;