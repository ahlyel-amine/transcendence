'use client';
import React from 'react';
import PerformanceGraph from '@/components/profile/PerformanceGraph';
import ProfileHeader from '@/components/profile/ProfileHeader';
import StatsSection from '@/components/profile/stateSection';
import { useProfile } from '@/store/profileStore';
import { Card } from '@/components/shared/Card';
import MatchesSidebar from '@/components/profile/matchesSidebar';
import Match from '@/types/Match';
import FriendRequestsContainer from '@/components/profile/me/FriendSection';

const ProfilePage: React.FC = () => {




  const { userProfile } = useProfile();
  console.log(userProfile, 'userProfile');

  if (!userProfile) {
    return <div className='text-background'>Please log in to view your profile.</div>;
  }
  
  const mockMatches: Match[] = [
    {
      id: "1",
      playerAvatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=player1&backgroundColor=d1d4f9",
      opponentAvatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=opponent1&backgroundColor=c0aede",
      score: "11:0",
      time: "1 min ago",
    },
    {
      id: "2",
      playerAvatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=player2&backgroundColor=b6e3f4",
      opponentAvatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=opponent2&backgroundColor=ffd5dc",
      score: "6:12",
      time: "20 min ago",
    },
    {
      id: "3",
      playerAvatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=player3&backgroundColor=d1d4f9",
      opponentAvatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=opponent3&backgroundColor=c0aede",
      score: "12:10",
      time: "2 days ago",
    }
  ]
  
  return (
    <div className="h-full w-full flex gap-4 ">
    <div className="w-full mx-auto px-2 py-4 sm:p-4 lg:p-6">
      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
        {/* Main Content */}
        <div className="bg-background  border-2 border-background  p-4 flex-1 flex flex-col gap-4 sm:gap-6">

            {/* Profile Header */}
            <ProfileHeader isme={true} profile={userProfile}/>

            {/* graph  */}
          <PerformanceGraph  matches={mockMatches}/>
            
            {/* stats */}
            <StatsSection winStreaks={6} matchesPlayed={123} globalRank={69} matches={mockMatches} />

        </div>

        {/* Sidebar - Shows as full width on mobile, side panel on desktop */}
        <div className="bg-background  border-2 border-background p-4 lg:w-[400px]">
        <FriendRequestsContainer/>
        </div>
        </div>
      </div>
  </div>
  );
};

export default ProfilePage;