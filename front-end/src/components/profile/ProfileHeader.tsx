import React from "react"
import {NotificationIcon} from "../icons/Icons"
import Avatar from "../shared/Avatar"
import UserProfile from "@/types/UserProfile";

interface ProfileHeaderProps {
profile: UserProfile;
}

export default function ProfileHeader({
 profile
}: ProfileHeaderProps) {
  return (
    <>
      <div className="p-3 sm:p-4 md:p-6 bg-wisteria relative">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
          {/* Left section - Avatar and buttons */}
          <div className="flex flex-col gap-2">
            {/* Avatar */}
            {/* <div className="border-4 border-background w-[100px] h-[100px] sm:w-[120px] sm:h-[120px]">
              <img src={avatar || "/images/avatar.svg"} alt={username} className="w-full h-full " />
            </div> */}
            <Avatar profile={profile} size="xl" borderClassName="border-4 border-background" />

            {/* Action buttons grid */}
            <div className="grid grid-cols-2 gap-2">
              <button className="bg-green p-2 aspect-square flex items-center justify-center">
                <NotificationIcon  className="w-4 h-4 sm:w-6 sm:h-6" />
              </button>
              <button className="bg-orange  p-2 aspect-square flex items-center justify-center">
              <NotificationIcon  className="w-4 h-4 sm:w-6 sm:h-6" />
              </button>
              <button className="bg-foreground  col-span-2 p-2 flex items-center justify-center">
              <NotificationIcon  className="w-4 h-4 sm:w-6 sm:h-6" />
              </button>
            </div>
          </div>

          {/* Center and Right - Username and Full name */}
          <div className="flex-1 flex flex-col sm:flex-row justify-between w-full">
            <div className="text-center sm:text-left">
              <h1 className="font-pixel text-xl sm:text-2xl md:text-3xl text-background opacity-50"> {profile.display_name}  </h1>
            </div>
            <div className="text-center sm:text-right mt-2 sm:mt-0">
              <h2 className="font-pixel text-base sm:text-lg md:text-xl text-background opacity-50">
                {profile.display_name.split(" ").map((part, index) => (
                  <React.Fragment key={index}>
                    {part}
                    <br />
                  </React.Fragment>
                ))}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Level Progress Bar */}
      <div className="relative h-6 sm:h-8 bg-foreground  flex items-center">
        {/* Progress indicator with pixel squares */}
        <div className="relative h-full bg-orange " style={{ width: `${profile.xp_progress}%` }}>
          <div className="absolute right-0 top-0 h-full w-4 flex items-center">
            <div className="w-2 h-2 bg-orange  translate-x-1/2" />
            <div className="w-2 h-2 bg-orange  translate-x-full translate-y-full" />
          </div>
        </div>

        {/* Level text */}
        <div className="absolute right-2 sm:right-4 inset-y-0 flex items-center">
          <span className="font-pixel text-xs sm:text-sm text-background">
            level {profile.level} - {profile.xp_progress}%
          </span>
        </div>
      </div>
    </>
  )
}

