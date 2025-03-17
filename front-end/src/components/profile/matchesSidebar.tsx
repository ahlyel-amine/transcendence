import React, { useCallback, useState } from "react";
import MatchHistory from "./matchHistory";
import { Card } from "../shared/Card";
import Match from "@/types/Match";

interface MatchesSidebarProps {
  matches: Match[];
}

function MatchesSidebar({ matches }: MatchesSidebarProps) {

  const matchesTogether = matches.length;
  const winsAgainst = matches.filter((match) => match.player1_score > match.player2_score).length;
  return (
    <div className="flex flex-col h-full gap-12 ">
      {/* Stats Cards */}
      <Card top className="bg-wine gab-12 flex flex-col p-4">
        {/* Matches Together */}
        <Card className="p-8 flex flex-col items-center justify-center border-b-8 border-wine bg-wisteria">
          <div className="  text-7xl text-white mb-4">
            {matchesTogether}
          </div>
          <div className=" text-3xl text-nowrap text-white">Matches Together</div>
        </Card>

        {/* Wins Against */}
        <Card className="p-8 flex flex-col items-center justify-center  bg-wisteria">
          <div className="text-7xl text-white mb-4">
            {winsAgainst}
          </div>
          <div className="text-3xl text-white">Wins Against</div>
        </Card>
      </Card>
      
      {/* Match History */}
      <Card top className="flex flex-col flex-grow bg-wine h-full">
        <h1 className=" text-3xl text-white mb-4">Match Against</h1>
        <MatchHistory matches={matches} side />
      </Card>
    </div>
  );
}

export default MatchesSidebar;