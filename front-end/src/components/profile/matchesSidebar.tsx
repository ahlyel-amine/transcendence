import React, { useCallback, useState } from "react";
import MatchHistory from "./matchHistory";
import { Card } from "../shared/Card";
import Match from "@/types/Match";

interface MatchesSidebarProps {
  matchesTogether: number;
  winsAgainst: number;
  matches: Match[];
}

function MatchesSidebar({ matchesTogether, winsAgainst, matches: initialMatches }: MatchesSidebarProps) {
  const [matches, setMatches] = useState<Match[]>(initialMatches);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  const loadMore = useCallback(() => {
    if (!hasMore) return;
    
    const newMatches = [...matches];
    const startIndex = page * 3;

    for (let i = 0; i < 3; i++) {
      const index = startIndex + i;
      newMatches.push({
        id: `sidebar-match-${index}`,
        playerAvatar: `https://api.dicebear.com/6.x/pixel-art/svg?seed=sidebarplayer${index}&backgroundColor=d1d4f9`,
        opponentAvatar: `https://api.dicebear.com/6.x/pixel-art/svg?seed=sidebaropponent${index}&backgroundColor=c0aede`,
        score: Math.random() > 0.5 ? "11:8" : "8:11",
        time: `${index + 1} min ago`,
      });
    }

    setMatches(newMatches);
    setPage((p) => p + 1);

    if (page >= 9) {
      setHasMore(false);
    }
  }, [page, matches, hasMore]);

  return (
    <div className="flex flex-col h-full gap-12 ">
      {/* Stats Cards */}
      <Card top className="bg-wine gab-12 flex flex-col p-4">
        {/* Matches Together */}
        <Card className="p-8 flex flex-col items-center justify-center border-b-8 border-wine bg-wisteria">
          <div className="  text-7xl text-white mb-4">
            {matchesTogether}
          </div>
          <div className="  text-2xl text-white">Matches Together</div>
        </Card>

        {/* Wins Against */}
        <Card className="p-8 flex flex-col items-center justify-center  bg-wisteria">
          <div className="  text-7xl text-white mb-4">
            {winsAgainst}
          </div>
          <div className="  text-2xl text-white">Wins Against</div>
        </Card>
      </Card>
      
      {/* Match History */}
      <Card top className="flex flex-col flex-grow bg-wine p-4 h-full">
        <h1 className="  text-2xl text-white mb-4">Match History</h1>
        <MatchHistory matches={matches} side />
      </Card>
    </div>
  );
}

export default MatchesSidebar;