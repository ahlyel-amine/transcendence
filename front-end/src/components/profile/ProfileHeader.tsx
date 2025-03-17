import React from "react";
import {
  AddFriendIcon,
  BlockIcon,
  ChatIcon,
} from "../icons/Icons";
import Avatar from "../shared/Avatar";
import UserProfile from "@/types/UserProfile";
import { Card } from "../shared/Card";
import { useFriends } from "@/store/friendsStore";
import FriendsButton from "./graph/friends/FriendsButton";
import { showInfoToast } from "@/app/utils/actions/toastActions";
import { useRouter } from "next/navigation";

interface ProfileHeaderProps {
  profile: UserProfile;
  isme?: boolean;
}

export default function ProfileHeader({
  profile,
  isme = false,
}: ProfileHeaderProps) {

  const {blockFriend} = useFriends();
  const router = useRouter();
  const handleBlockUser = () => {
    blockFriend(profile.username);
    showInfoToast(`Blocked ${profile.username} successfully`);
    router.push("/");
  };

  
  return (
    <>
      <Card
        top={true}
        className="p-3 sm:p-4 md:p-6 bg-empress  relative justify-center"
      >
        <div
          className={`flex flex-col sm:flex-row items-center ${
            isme ? "gap-80" : "gap-8"
          } `}
        >
          {/* Left section - Avatar and buttons */}
          <div className="flex flex-col gap-2">
            {/* Avatar */}
            <Avatar
              username={profile.username}
              avatar={profile.avatar}
              size="xl"
              borderClassName="border-4 border-wine"
              className="justify-center items-center flex"
            />
          </div>
          {!isme && (
            <div className="flex flex-row gap-3">
              {/* Action buttons grid */}
              <div className="grid grid-cols-2 gap-2">
              <FriendsButton profile={profile} />
                <button className="bg-orange h-16 w-16 "
                onClick={() => handleBlockUser()}
                >
                  <BlockIcon
                    height={38}
                    width={38}
                    className="flex justify-center items-center"
                  />
                </button>
                <button className="bg-foreground w-36 h-14 col-span-2 p-2 flex items-center justify-center"
                onClick={() => router.push(`/pimpon/chat/${profile.username}`)}
                >
                  <ChatIcon
                    height={38}
                    width={38}
                    className="flex justify-center items-center"
                  />
                </button>
              </div>
            </div>
          )}
          {/* Center and Right - Username and Full name */}
          <div className="flex-1 flex flex-col sm:flex-row justify-between w-full">
            <div className="text-center sm:text-left">
              <h1 className="  text-xl sm:text-2xl md:text-[64px] text-background opacity-50">
                {" "}
                {profile.username}{" "}
              </h1>
            </div>
            <div className="text-center sm:text-right mt-2 sm:mt-0">
              {profile.username !== profile.display_name && (
                <h2 className="text-base sm:text-lg md:text-[64px] text-background opacity-50">
                  {profile.display_name.split(" ").map((part, index) => (
                    <div key={index}>
                      {part}
                      <br />
                    </div>
                  ))}
                </h2>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Level Progress Bar */}
      <div className="relative h-6 sm:h-14 bg-white border-4 border-white flex items-center">
        {/* Progress indicator with pixel squares */}
        <div
          className="relative h-full bg-orange"
          style={{ width: `${parseInt(profile.xp_progress)}%` }}
        ></div>

        {/* Level text */}
        <div className="absolute right-[50%] inset-y-0 flex items-center">
          <span className="text-xs sm:text-sm text-background">
            level {profile.level} - {profile.xp_progress}%
          </span>
        </div>
      </div>
    </>
  );
}
