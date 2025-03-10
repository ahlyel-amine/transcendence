import React from "react"
import { Card } from "../shared/Card"
import Match from "@/types/Match"
import { ScrollableContents } from "../shared/ScrolContents"

interface MatchHistoryProps {
  matches: Match[]
  side?: boolean;
}

export default function MatchHistory({ matches , side = false}: MatchHistoryProps) {
  const isWin = (score: string) => {
    const [player, opponent] = score.split(":").map(Number)
    return player > opponent
  }

  return (
    <div className={`flex flex-col gap-2 md:col-span-2 lg:col-span-1  ${side ? "h-[400px]" : "h-60"}`}>
      <ScrollableContents className="h-full scrollbar-thin scrollbar-thumb-Thunder">
        <div className="flex flex-col gap-2 p-1">
          {matches.map((match, index) => (
            <Card
              top={true}
              key={index}
              className="flex items-center bg-wisteria sm:p-3"
            >
              <div className="flex items-center w-full justify-evenly h-14 gap-2 sm:gap-3">
                <div className="w-6 h-6 sm:w-8 sm:h-8 overflow-hidden">
                  <img
                    src={match.playerAvatar || "/placeholder.svg"}
                    alt="Player"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span
                  className={`  text-base sm:text-lg ${
                    isWin(match.score) ? "text-[#73b06f]" : "text-orange "
                  }`}
                >
                  {match.score}
                </span>
                <div className="w-6 h-6 sm:w-8 sm:h-8 overflow-hidden">
                  <img
                    src={match.opponentAvatar || "/placeholder.svg"}
                    alt="Opponent"
                    className="w-full h-full object-cover "
                  />
                </div>
              </div>
              <div className="gap-2 border-l-2 border-solid w-11 h-full order-2 border-white ">
                <span className="  text-[10px] sm:text-xs h-full ">{match.time}</span>
              </div>
            </Card>
          ))}
        </div>
      </ScrollableContents>
    </div>
  )
}
