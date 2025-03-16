"use client";
import React, { useState, useEffect } from "react";
import PerformanceGraph from "@/components/profile/graph/PerformanceGraph";
import ProfileHeader from "@/components/profile/ProfileHeader";
import StatsSection from "@/components/profile/stateSection";
import { useProfile } from "@/store/profileStore";
import Match from "@/types/Match";
import FriendRequestsContainer from "@/components/profile/me/FriendSection";
import LineGraph from "@/components/profile/graph/lineGraph";

const ProfilePage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { userProfile } = useProfile();

  // Add effect to simulate loading and check for profile
  useEffect(() => {
    // Short timeout to simulate loading (remove if not needed)
    const timer = setTimeout(() => {
      setLoading(false);
      if (!userProfile) {
        setError("Unable to load profile information");
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [userProfile]);

  const mockMatches: Match[] = [
    {
      id: "1",
      playerUsername: "Player 1",
      opponentUsername: "Opponent 1",
      playerAvatar:
        "https://api.dicebear.com/6.x/pixel-art/svg?seed=player1&backgroundColor=d1d4f9",
      opponentAvatar:
        "https://api.dicebear.com/6.x/pixel-art/svg?seed=opponent1&backgroundColor=c0aede",
      scorePlayer: "11",
      scoreopponent: "0",
      time: "1 min ago",
    },
    {
      id: "2",
      playerUsername: "Player 2",
      opponentUsername: "Opponent 2",
      playerAvatar:
        "https://api.dicebear.com/6.x/pixel-art/svg?seed=player2&backgroundColor=b6e3f4",
      opponentAvatar:
        "https://api.dicebear.com/6.x/pixel-art/svg?seed=opponent2&backgroundColor=ffd5dc",
      scorePlayer: "11",
      scoreopponent: "3",
      time: "20 min ago",
    },
    {
      id: "3",
      playerUsername: "Player 3",
      opponentUsername: "Opponent 3",
      playerAvatar:
        "https://api.dicebear.com/6.x/pixel-art/svg?seed=player3&backgroundColor=d1d4f9",
      opponentAvatar:
        "https://api.dicebear.com/6.x/pixel-art/svg?seed=opponent3&backgroundColor=c0aede",
      scorePlayer: "11",
      scoreopponent: "3",
      time: "2 days ago",
    },  {
      id: "3",
      playerUsername: "Player 3",
      opponentUsername: "Opponent 3",
      playerAvatar:
        "https://api.dicebear.com/6.x/pixel-art/svg?seed=player3&backgroundColor=d1d4f9",
      opponentAvatar:
        "https://api.dicebear.com/6.x/pixel-art/svg?seed=opponent3&backgroundColor=c0aede",
      scorePlayer: "11",
      scoreopponent: "3",
      time: "2 days ago",
    },  {
      id: "3",
      playerUsername: "Player 3",
      opponentUsername: "Opponent 3",
      playerAvatar:
        "https://api.dicebear.com/6.x/pixel-art/svg?seed=player3&backgroundColor=d1d4f9",
      opponentAvatar:
        "https://api.dicebear.com/6.x/pixel-art/svg?seed=opponent3&backgroundColor=c0aede",
      scorePlayer: "11",
      scoreopponent: "3",
      time: "2 days ago",
    },
  ];

  return (
    <div className="h-full w-full flex gap-4 ">
      <div className="w-full mx-auto px-2 py-4 sm:p-4 lg:p-6">
        {loading ? (
          <div className="flex flex-col text-4xl h-full bg-background items-center justify-center text-center text-forground">
            Loading...
          </div>
        ) : error ? (
          <div className="flex flex-col text-4xl h-full bg-background items-center justify-center text-center text-red">
            {error}
          </div>
        ) : !userProfile ? (
          <div className="flex flex-col text-4xl h-full bg-background items-center justify-center text-center text-red">
            Please log in to view your profile.
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
            {/* Main Content */}
            <div className="bg-background border-2 border-background p-4 flex-1 flex flex-col gap-4 sm:gap-6">
              {/* Profile Header */}
              <ProfileHeader isme={true} profile={userProfile} />

              {/* graph  */}
              <PerformanceGraph matches={mockMatches} />

              {/* stats */}
              <StatsSection
                rank={userProfile.rank}
                winStreaks={6}
                matchesPlayed={123}
                globalRank={69}
                matches={mockMatches}
              />
            </div>

            {/* Sidebar - Shows as full width on mobile, side panel on desktop */}
            <div className="bg-background border-2 border-background p-4 lg:w-[400px]">
              <FriendRequestsContainer />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
