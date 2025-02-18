import React from "react"
import Match, { Rank } from "@/types/Match"
import RankIcon from "../icons/RankIcon"


interface StatsSectionProps {
  winStreaks: number
  matchesPlayed: number
  globalRank: number
  matches: Match[]
  rank?: Rank;
}

export default function StatsSection({ winStreaks, matchesPlayed, globalRank, matches ,rank}: StatsSectionProps) {
  const isWin = (score: string) => {
    const [player, opponent] = score.split(":").map(Number)
    return player > opponent
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_1fr_2fr_1fr] gap-4 p-4 sm:p-6 bg-wine ">
      {/* Win Streaks */}
      <div className="flex flex-col items-center justify-center p-4 sm:p-6 border-2 border-[#73b06f]/20 bg-wine ">
        <div className="font-pixel text-4xl sm:text-6xl text-white mb-2 relative">
          <div className="relative">
            <span className="relative z-10">{winStreaks}</span>
            <div className="absolute -left-1 -top-1 text-white/20">{winStreaks}</div>
          </div>
        </div>
        <div className="font-pixel text-xs sm:text-sm text-[#73b06f]">Win Streaks</div>
      </div>

      {/* Stats Column */}
      <div className="flex flex-col gap-4">
        {/* Matches Played */}
        <div className="flex flex-col items-center justify-center p-3 sm:p-4 border-2 border-[#73b06f]/20 bg-wine ">
          <div className="font-pixel text-xl sm:text-2xl text-white mb-1">{matchesPlayed}</div>
          <div className="font-pixel text-[10px] sm:text-xs text-green text-center">Matches Played</div>
        </div>
        {/* Global Rank */}
        <div className="flex flex-col items-center justify-center p-3 sm:p-4 border-2 border-[#73b06f]/20 bg-wine ">
          <div className="font-pixel text-xl sm:text-2xl text-white mb-1">{globalRank}</div>
          <div className="font-pixel text-[10px] sm:text-xs text-green text-center">Global Rank</div>
        </div>
      </div>

      {/* Match History */}
      <div className="flex flex-col gap-2 md:col-span-2 lg:col-span-1">
        {matches.map((match, index) => (
          <div
            key={index}
            className="flex items-center justify-between border-2 border-[#73b06f]/20 bg-wine  p-2 sm:p-3"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 border-[#73b06f]/20 overflow-hidden">
                <img
                  src={match.playerAvatar || "/placeholder.svg"}
                  alt="Player"
                  className="w-full h-full object-cover pixelated"
                />
              </div>
              <span
                className={`font-pixel text-base sm:text-lg ${
                  isWin(match.score) ? "text-[#73b06f]" : "text-orange "
                }`}
              >
                {match.score}
              </span>
              <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 border-[#73b06f]/20 overflow-hidden">
                <img
                  src={match.opponentAvatar || "/placeholder.svg"}
                  alt="Opponent"
                  className="w-full h-full object-cover pixelated"
                />
              </div>
            </div>
            <span className="font-pixel text-[10px] sm:text-xs text-[#73b06f]/60">{match.time}</span>
          </div>
        ))}
      </div>

      {/* Unranked Badge */}
      <div className="flex flex-col items-center justify-center p-4 sm:p-6 border-2 border-[#73b06f]/20 bg-wine ">
        <div className="w-16 h-16 sm:w-24 sm:h-24 relative mb-2">
          <RankIcon rank={rank} className="absolute top-0 left-0" />
        </div>
        <div className="font-pixel text-xs sm:text-sm text-[#73b06f]">{rank?.toLocaleLowerCase()}</div>
      </div>
    </div>
  )
}

