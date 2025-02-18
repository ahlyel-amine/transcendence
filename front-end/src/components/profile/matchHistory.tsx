import React from "react"

interface Match {
  opponent: string
  score: string
  time: string
}

interface MatchHistoryProps {
  matches: Match[]
}

export default function MatchHistory({ matches }: MatchHistoryProps) {
  return (
    <div className="p-6 bg-background border-2 border-[#73b06f]">
      <div className="flex flex-col gap-2">
        {matches.map((match, index) => (
          <div key={index} className="flex items-center justify-between border-2 border-green p-3">
            <div className="flex items-center gap-3">
              <img src="/placeholder.svg?height=32&width=32" alt={match.opponent} className="w-8 h-8 pixelated" />
              <span className="font-pixel text-foreground ">{match.opponent}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-pixel text-orange ">{match.score}</span>
              <span className="font-pixel text-[#a89984] text-sm">{match.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

