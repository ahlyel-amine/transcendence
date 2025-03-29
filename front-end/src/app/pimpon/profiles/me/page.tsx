"use client";
import React, { useState, useEffect, use } from "react";
import PerformanceGraph from "@/components/profile/graph/PerformanceGraph";
import ProfileHeader from "@/components/profile/ProfileHeader";
import StatsSection from "@/components/profile/stateSection";
import { useProfile } from "@/store/profileStore";
import FriendRequestsContainer from "@/components/profile/me/FriendSection";
import { useMatches } from "@/store/MatchStore";
import Match from "@/types/Match";

const ProfilePage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [winrate, setWinrate] = useState(0);
  const { userProfile } = useProfile();
  const {getMatchHistory,matchHistory,getWinRate} = useMatches();

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
      if (!userProfile) {
        setError("Unable to load profile information");
      }
      getMatchHistory().then((response) => {
      const fetchWinRate = async () => {
        const rate = await getWinRate(response) ;
        setWinrate(rate);
      };
      fetchWinRate();
      }
      );
    }, 500);

    return () => clearTimeout(timer);
  }, [userProfile]);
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
              <PerformanceGraph  matches={matchHistory}  />

              {/* stats */}
              <StatsSection
                rank={userProfile.rank}
                winStreaks={userProfile.win_streak}
                matchesPlayed={matchHistory.length}
                winrates={winrate}
                matches={matchHistory}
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
