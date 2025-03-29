import React from "react";
import Match, { Rank } from "@/types/Match";
import RankIcon from "../icons/RankIcon";
import { Card } from "../shared/Card";
import MatchHistory from "./matchHistory";

interface StatsSectionProps {
  winStreaks: number;
  matchesPlayed: number;
  winrates:  number;
  matches: Match[];
  rank?: Rank;
}

export default function StatsSection({
  winStreaks,
  matchesPlayed,
  winrates,
  matches,
  rank,
  
}: StatsSectionProps) {
  return (
    <Card
      top={true}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_1fr_2fr_1fr] gap-4 p-4 sm:p-6 bg-wine "
    >
      {/* Win Streaks */}
      <Card className="flex flex-col items-center justify-center p-4 sm:p-6 bg-wisteria ">
        <div className="  text-4xl sm:text-6xl text-white mb-2 relative">
          <div className="relative">
            <span className="relative z-10">{winStreaks}</span>
            {/* <div className="absolute -left-1 -top-1 text-white/20">{winStreaks}</div> */}
          </div>
        </div>
        <div className="  text-xs sm:text-sm text-white text-center">Win Streaks</div>
      </Card>

      {/* Stats Column */}
      <div className="flex flex-col gap-4 justify-between">
        {/* Matches Played */}
        <Card className="flex flex-col h-full items-center justify-center p-3 sm:p-4 bg-wisteria ">
          <div className="  text-xl sm:text-2xl text-white mb-1">
            {matchesPlayed}
          </div>
          <div className="  text-white  text-xs sm:text-xl text-center">
            Matches Played
          </div>
        </Card>
        {/* Global Rank */}
        <Card className="flex flex-col h-full items-center justify-center p-3 sm:p-4 bg-wisteria ">
          <div className="  text-xl sm:text-2xl text-white mb-1">
            {isNaN(winrates) ? 0 : winrates}%
          </div>
          <div className="  text-white  text-xs sm:text-xl text-center">
            Win Rate
          </div>
        </Card>
      </div>

      {/* Match History */}
      <MatchHistory matches={matches} />
      {/* Unranked Badge */}
      <Card className="flex flex-col items-center justify-center p-4 sm:p-6 bg-wisteria ">
        <div className="w-16 h-16 sm:w-24 sm:h-24 relative mb-2">
          <RankIcon rank={rank} className="absolute top-0 left-0" />
        </div>
        <div className=" text-white  text-xs sm:text-xl ">{rank?.toLocaleLowerCase()}</div>
      </Card>
    </Card>
  );
}
