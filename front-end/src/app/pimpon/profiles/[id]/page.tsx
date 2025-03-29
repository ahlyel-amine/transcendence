'use client';
import React, { use, useEffect, useState } from 'react';
import PerformanceGraph from '@/components/profile/graph/PerformanceGraph';
import ProfileHeader from '@/components/profile/ProfileHeader';
import StatsSection from '@/components/profile/stateSection';
import MatchesSidebar from '@/components/profile/matchesSidebar';
import UserProfile from '@/types/UserProfile';
import {useProfile } from '@/store/profileStore';
import { useMatches } from '@/store/MatchStore';
import { useRouter } from 'next/navigation';

const ProfilePage: React.FC<{ params: Promise<{ id: string }> }> = ({ params }) => {
  const [CurruserProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const {getUserProfileById } = useProfile();
  const {getUserMatchHistory,isWin,getWinRate,getMatchAgainstOpponent} = useMatches();
  const [winrate, setWinrate] = useState(0);
  const [matches, setMatches] = useState([]);
  const [matchesagainst, setmatchesagainst] = useState([]);
  const unwrappedParams = React.use(params);
  const router = useRouter();
  useEffect(() => {
    if (unwrappedParams?.id) {
      getUserProfileById(unwrappedParams.id)
        .then(async (response) => {
          if (response?.success) {
            setUserProfile(response.profile);

            const matchHistorys = await getUserMatchHistory(response.profile.username);
            console.log('Match History:', matchHistorys);
            setMatches(matchHistorys);
            const matchesagainsts = await getMatchAgainstOpponent(response.profile.username);
            setmatchesagainst(matchesagainsts);
            const fetchWinRate = async () => {
              const rate = await getWinRate(matchHistorys) ;
              setWinrate(rate);
            };
            
            fetchWinRate();
          } else {
            setError(response?.error || 'Failed to get profile information');
            router.push('/pimpon/profile/' + unwrappedParams?.id);
          }
        })
        .catch((error) => {
          console.error('Failed to fetch user profile:', error);
          router.push('/pimpon/profiles' + unwrappedParams?.id);
          setError('Failed to fetch user profile.');
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [unwrappedParams?.id, getUserProfileById]);
  
  const winsAgainst = matches.filter((match) => isWin(match)).length;
  return (
    <div className="h-full w-full flex gap-4">
      <div className="w-full mx-auto px-2 py-4 sm:p-4 lg:p-6">
        {loading ? (
          <div className="flex flex-col text-4xl h-full bg-background items-center justify-center text-center text-forground">Loading...</div>
        ) : error ? (
          <div className="flex flex-col text-4xl h-full bg-background items-center justify-center text-center text-red">{error}</div>
        ) : !CurruserProfile ? (
          <div className="flex flex-col text-4xl h-full bg-background items-center justify-center text-center text-red">User not found.</div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
            {/* Main Content */}
            <div className="bg-background border-2 border-background p-4 flex-1 flex flex-col gap-4 sm:gap-6">
              {/* Profile Header */}
              <ProfileHeader profile={CurruserProfile}/>
              {/* Graph */}
              <PerformanceGraph matches={matches} />
              {/* Stats */}
              <StatsSection
                rank={CurruserProfile.rank}
                winStreaks={CurruserProfile.win_streak}
                matchesPlayed={matches.length}
                winrates={winrate}
                matches={matches}
              />
            </div>

            {/* Sidebar - Shows as full width on mobile, side panel on desktop */}
            <div className="bg-background border-2 border-background p-4 lg:w-[400px]">
              <MatchesSidebar winsAgainst={winsAgainst}  matches={matchesagainst} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
