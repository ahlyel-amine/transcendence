"use client"

import { apiGet } from "@/app/utils/actions/apiActions"
import { CupIcon } from "@/components/icons/Icons"
import Avatar from "@/components/shared/Avatar"
import { ScrollableContents } from "@/components/shared/ScrolContents"
import { useState, useEffect } from "react"

interface UserProfile {
  username: string
  level: number
  xp: number
  win_rate: number
}

interface RankedPlayer extends UserProfile {
  stats: {
    winRate: string
    elo: number
    matchesPlayed: number
  }
}

function RankPage() {
  const [players, setPlayers] = useState<RankedPlayer[]>([])

  useEffect(() => {
    const fetchAndRankPlayers = async () => {
      try {
        // Fetch data from the API
        const profiles = await apiGet("leaderboard","getLeaderboard")         // Replace with your actual API endpoint

        console.log("Profiles:", profiles)
        // Process the profiles to include stats
        const rankedPlayers = profiles.map((profile:any) => {
          // Simulate ELO and matches played (you can replace this with real logic)
          const matchesPlayed = Math.floor(Math.random() * 50) + 10 // Random between 10 and 60
          const elo = Math.floor(Math.random() * 500) + 1000 // Random ELO between 1000 and 1500

          return {
            ...profile,
            stats: {
              winRate: `${profile.win_rate}%`, // Convert win_rate to string percentage
              elo,
              matchesPlayed,
            },
          }
        })

        // Sort by ELO
        rankedPlayers.sort((a:any, b:any) => b.stats.level - a.stats.level)

        setPlayers(rankedPlayers)
      } catch (error) {
        console.error("Error fetching or processing players:", error)
      }
    }

    fetchAndRankPlayers()
  }, [])

  const renderTopPlayer = (player: RankedPlayer, rank: number) => {
    const colors = {
      1: "border-orange bg-[#3d3048]",
      2: "border-[#73b06f] bg-[#3d3048]",
      3: "border-foreground bg-[#3d3048]",
    }

    const icons = {
      1: <CupIcon className="w-8 h-8 text-orange" />,
      2: <CupIcon className="w-8 h-8 text-[#73b06f]" />,
      3: <CupIcon className="w-8 h-8 text-foreground" />,
    }

    return (
      <div
        key={player.username}
        className={`border-2 ${colors[rank as keyof typeof colors]} p-6 flex flex-col items-center gap-4`}
      >
        {icons[rank as keyof typeof icons]}
        <div className="w-24 h-24 border-4 border-[#73b06f] overflow-hidden">
          <Avatar
            username={player.username} // Replace with actual avatar URL if available
            className="w-full h-full object-cover"
          />
        </div>
        <div className="text-center">
          <h3 className="text-xl text-[#ffffff] mb-2">{player.username}</h3>
          <p className="text-sm text-[#73b06f]">Level {player.level}</p>
          <p className="text-sm text-orange">ELO {player.stats.elo}</p>
          <p className="text-sm text-foreground">{player.stats.winRate} Win Rate</p>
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
              key={player.username}
              className="bg-[#3d3048] p-4 flex items-center gap-4 hover:bg-[#58406b] transition-colors"
            >
              <span className="text-lg text-[#9c94aa] w-8">{index + 4}</span>
              <img
                src="/placeholder.svg" // Replace with actual avatar URL if available
                alt={player.username}
                className="w-12 h-12 border-2 border-[#73b06f] pixelated"
              />
              <div className="flex-1">
                <h3 className="text-sm text-[#ffffff]">{player.username}</h3>
                <p className="text-xs text-[#9c94aa]">Level {player.level}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-orange">ELO {player.stats.elo}</p>
                <p className="text-xs text-foreground">{player.stats.winRate} Win Rate</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollableContents>
    </div>
  )
}

export default RankPage