import React from "react";
import { Card } from "../shared/Card";
import Match from "@/types/Match";
import { ScrollableContents } from "../shared/ScrolContents";

interface MatchHistoryProps {
  matches: Match[];
  side?: boolean;
}

export default function MatchHistory({
  matches,
  side = false,
}: MatchHistoryProps) {
  const isWin = (match: Match) => {
    return match.scorePlayer > match.scoreopponent;
  };

  return (
    <div
      className={`flex flex-col gap-2 md:col-span-2 lg:col-span-1  ${
        side ? "h-[400px]" : "h-60"
      }`}
    >
      <ScrollableContents className="h-full scrollbar-thin scrollbar-thumb-Thunder">
        <div className="flex flex-col">
          {matches.map((match, index) => (
            <Card
              top={true}
              key={index}
              className="flex items-center bg-wisteria"
            >
              <div className="w-[80%] flex relative justify-between items-center px-2 py-2.5 border-r-4 border-solid border-r-zinc-400 border-r-opacity-50 h-[66px]  max-md:w-[280px] max-sm:p-1.5 max-sm:w-[220px]">
                <div className="flex justify-center items-center border border-solid shadow-sm bg-zinc-300 border-zinc-800 h-[42px] w-[42px] max-sm:w-9 max-sm:h-9">
                  <img
                    src={match.playerAvatar || "/placeholder.svg"}
                    alt="Player"
                    className="shrink-0 h-[42px] w-[42px] max-sm:w-9 max-sm:h-9 object-cover"
                  />
                </div>

                {/* Score Display */}
                <div className="flex gap-2.5 justify-center items-center h-[66px] w-[105px]">
                  <span
                    className={`text-xl text-center ${
                      isWin(match) ? "text-[#73b06f]" : "text-orange"
                    } max-sm:text-3xl`}
                  >
                    {match.scorePlayer}
                  </span>
                  <span className="text-xl text-center text-neutral-500 max-sm:text-3xl">
                    :
                  </span>
                  <span
                    className={`text-xl text-center ${
                      !isWin(match) ? "text-[#73b06f]" : "text-orange"
                    } max-sm:text-3xl`}
                  >
                    {match.scoreopponent}
                  </span>
                </div>

                {/* Opponent Avatar */}
                <div className="flex justify-center items-center border border-solid shadow-sm bg-zinc-300 border-zinc-800 h-[42px] w-[42px] max-sm:w-9 max-sm:h-9">
                  <img
                    src={match.opponentAvatar || "/placeholder.svg"}
                    alt="Opponent"
                    className="shrink-0 h-[42px] w-[42px] max-sm:w-9 max-sm:h-9 object-cover"
                  />
                </div>
              </div>
                <div className="flex w-[40%] justify-center items-center px-2 h-full">
                <span className="text-xs justify-center items-center text-center truncate">
                  {match.time}
                </span>
                </div>
            </Card>
          ))}
        </div>
      </ScrollableContents>
    </div>
  );
}
