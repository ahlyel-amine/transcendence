'use client';
import React, { useEffect, useState } from 'react';
import PerformanceGraph from '@/components/profile/PerformanceGraph';
import ProfileHeader from '@/components/profile/ProfileHeader';
import StatsSection from '@/components/profile/stateSection';
import MatchesSidebar from '@/components/profile/matchesSidebar';
import { generateFakeMatches, calculateStats, generatePerformanceData } from '@/store/Fake/matches';
import { useFakeProfiles } from '@/store/Fake/Profile';
import UserProfile from '@/types/UserProfile';

const ProfilePage: React.FC<{ params: Promise<{ id: string }> }> = ({ params }) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { getFakeUserProfileById } = useFakeProfiles();

  const unwrappedParams = React.use(params);
  
  useEffect(() => {
    if (unwrappedParams?.id) {
      getFakeUserProfileById(unwrappedParams.id)
        .then((profile) => {
          setUserProfile(profile.profile);
          setLoading(false);
        })
        .catch((e) => {
          setError(e.message);
          setLoading(false);
        });
    }
  }, [unwrappedParams?.id]); 

  if (loading) {
    return <div className="text-center text-background">Loading...</div>;
  }

  if (error) {
    return <div className="text-center text-error">{error}</div>;
  }

  if (!userProfile) {
    return <div className="text-center text-background">User not found.</div>;
  }

  // Generate fake matches for the user
  const mockMatches = generateFakeMatches(10, userProfile.user);

  // Calculate performance data and stats
  const performanceData = generatePerformanceData(mockMatches, userProfile.user);
  const stats = calculateStats(mockMatches);

  return (
    <div className="h-full w-full flex gap-4">
      <div className="w-full mx-auto px-2 py-4 sm:p-4 lg:p-6">
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
          {/* Main Content */}
          <div className="bg-background border-2 border-background p-4 flex-1 flex flex-col gap-4 sm:gap-6">
            {/* Profile Header */}
            <ProfileHeader profile={userProfile}/>
            {/* Graph */}
            <PerformanceGraph matches={performanceData.map(match => ({ ...match, playerAvatar: '', opponentAvatar: '' }))} />
            {/* Stats */}
            <StatsSection
              rank={userProfile.rank}
              winStreaks={stats.winStreaks}
              matchesPlayed={stats.matchesPlayed}
              globalRank={Math.floor(stats.elo / 100)}
              matches={mockMatches}
            />
          </div>

          {/* Sidebar - Shows as full width on mobile, side panel on desktop */}
          <div className="bg-background border-2 border-background p-4 lg:w-[400px]">
            <MatchesSidebar matchesTogether={3} winsAgainst={1} matches={mockMatches} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;