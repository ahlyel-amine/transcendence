"use client"

import { CupIcon } from "@/components/icons/Icons"
import { ScrollableContents } from "@/components/shared/ScrolContents"
import { useFakeProfiles } from "@/store/Fake/Profile"
import { calculateStats, generateFakeMatches } from "@/store/Fake/matches"
import UserProfile from "@/types/UserProfile"
import { profile } from "console"
import { useState, useEffect } from "react"


interface RankedPlayer extends UserProfile {
  stats: {
    winRate: string
    elo: number
    matchesPlayed: number
  }
}

function RankPage() {
  const [players, setPlayers] = useState<RankedPlayer[]>([])
  const { listAllProfiles } = useFakeProfiles()

  useEffect(() => {
    const fetchAndRankPlayers = async () => {
      const { profiles } = await listAllProfiles()

      const rankedPlayers = profiles.map((profile) => {
        const matches = generateFakeMatches(50, profile.user)
        const stats = calculateStats(matches)
        return {
          ...profile,
          stats,
        }
      })

      // Sort by ELO
      rankedPlayers.sort((a, b) => b.stats.elo - a.stats.elo)
      setPlayers(rankedPlayers)
    }

    fetchAndRankPlayers()
  }, [listAllProfiles])

  const renderTopPlayer = (player: RankedPlayer, rank: number) => {
    const colors = {
      1: "border-[#f26434] bg-[#3d3048]",
      2: "border-[#73b06f] bg-[#3d3048]",
      3: "border-foreground  bg-[#3d3048]",
    }

    const icons = {
      1: <CupIcon className="w-8 h-8 text-[#f26434]" />,
      2: <CupIcon className="w-8 h-8 text-[#73b06f]" />,
      3: <CupIcon className="w-8 h-8 text-foreground " />,
    }

    return (
      <div  key={player.user} className={`border-2 ${colors[rank as keyof typeof colors]} p-6 flex flex-col items-center gap-4`}>
        {icons[rank as keyof typeof icons]}
        <div className="w-24 h-24 border-4 border-[#73b06f] overflow-hidden">
          <img
            src={player.avatar || "/placeholder.svg"}
            alt={player.display_name}
            className="w-full h-full object-cover pixelated"
          />
        </div>
        <div className="text-center">
          <h3 className="font-pixel text-xl text-[#ffffff] mb-2">{player.display_name}</h3>
          <p className="font-pixel text-sm text-[#73b06f]">Level {player.level}</p>
          <p className="font-pixel text-sm text-[#f26434]">ELO {player.stats.elo}</p>
          <p className="font-pixel text-sm text-foreground ">{player.stats.winRate}% Win Rate</p>
        </div>
      </div>
    )
  }

  return (
      <div className="bg-[#322947] p-6 w-full h-full">
        {/* Top 3 Players */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {players.slice(0, 3).map((player, index) => renderTopPlayer(player, index + 1))}
        </div>

        {/* Player List */}
        <ScrollableContents className="h-[calc(100vh-400px)]">
          <div className="space-y-2">
            {players.slice(3).map((player, index) => (
              <div
                key={player.user}
                className="bg-[#3d3048] p-4 flex items-center gap-4 hover:bg-[#58406b] transition-colors"
              >
                <span className="font-pixel text-lg text-[#9c94aa] w-8">{index + 4}</span>
                <img
                  src={player.avatar || "/placeholder.svg"}
                  alt={player.display_name}
                  className="w-12 h-12 border-2 border-[#73b06f] pixelated"
                />
                <div className="flex-1">
                  <h3 className="font-pixel text-sm text-[#ffffff]">{player.display_name}</h3>
                  <p className="font-pixel text-xs text-[#9c94aa]">Level {player.level}</p>
                </div>
                <div className="text-right">
                  <p className="font-pixel text-sm text-[#f26434]">ELO {player.stats.elo}</p>
                  <p className="font-pixel text-xs text-foreground ">{player.stats.winRate}% Win Rate</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollableContents>
      </div>
  )
}

export default RankPage