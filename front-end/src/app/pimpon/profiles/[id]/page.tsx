'use client';
import React, { use, useEffect, useState } from 'react';
import PerformanceGraph from '@/components/profile/graph/PerformanceGraph';
import ProfileHeader from '@/components/profile/ProfileHeader';
import StatsSection from '@/components/profile/stateSection';
import MatchesSidebar from '@/components/profile/matchesSidebar';
import { generateFakeMatches, calculateStats, generatePerformanceData } from '@/store/Fake/matches';
import UserProfile from '@/types/UserProfile';
import {useProfile } from '@/store/profileStore';

const ProfilePage: React.FC<{ params: Promise<{ id: string }> }> = ({ params }) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getUserProfileById } = useProfile();

  const unwrappedParams = React.use(params);
  
  useEffect(() => {
    if (unwrappedParams?.id) {
      getUserProfileById(unwrappedParams.id)
        .then((response) => {
          console.log('response', response);
          if (response?.success) {
            setUserProfile(response.profile);
          } else {
            setError(response?.error || 'Failed to get profile information');
          }
        })
        .catch((error) => {
          console.error('Failed to fetch user profile:', error);
          setError('Failed to fetch user profile.');
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [unwrappedParams?.id, getUserProfileById]);

  // Generate fake matches for the user if profile exists
  const mockMatches = userProfile ? generateFakeMatches(10, userProfile.user) : [];
  
  // Calculate performance data and stats if profile exists
  const performanceData = userProfile ? generatePerformanceData(mockMatches, userProfile.user) : [];
  const stats = userProfile ? calculateStats(mockMatches) : { winStreaks: 0, matchesPlayed: 0, elo: 0 };

  return (
    <div className="h-full w-full flex gap-4">
      <div className="w-full mx-auto px-2 py-4 sm:p-4 lg:p-6">
        {loading ? (
          <div className="flex flex-col text-4xl h-full bg-background items-center justify-center text-center text-forground">Loading...</div>
        ) : error ? (
          <div className="flex flex-col text-4xl h-full bg-background items-center justify-center text-center text-red">{error}</div>
        ) : !userProfile ? (
          <div className="flex flex-col text-4xl h-full bg-background items-center justify-center text-center text-red">User not found.</div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
            {/* Main Content */}
            <div className="bg-background border-2 border-background p-4 flex-1 flex flex-col gap-4 sm:gap-6">
              {/* Profile Header */}
              <ProfileHeader profile={userProfile}/>
              {/* Graph */}
              <PerformanceGraph matches={mockMatches} />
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
        )}
      </div>
    </div>
  );
};

export default ProfilePage;