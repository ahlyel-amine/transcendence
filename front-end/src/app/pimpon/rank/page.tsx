"use client";

import { apiGet } from "@/app/utils/actions/apiActions";
import { CupIcon } from "@/components/icons/Icons";
import Avatar from "@/components/shared/Avatar";
import RankIcon from "@/components/icons/RankIcon";
import { ScrollableContents } from "@/components/shared/ScrolContents";
import { Card } from "@/components/shared/Card";
import { Leaderboard } from "@/types/GameSettings";
import { useState, useEffect } from "react";
import { Rank } from "@/types/Match";

interface RankedPlayer extends Leaderboard {
  rank?: Rank;
  position: number;
}

function RankPage() {
  const [players, setPlayers] = useState<RankedPlayer[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setIsLoading(true);
        const leaderboardData = await apiGet("leaderboard", "getLeaderboard");

        // Process and enhance the leaderboard data
        const enhancedPlayers = leaderboardData.map(
          (player: Leaderboard, index: number) => {
            // Assign ranks based on win rate - this is an example logic
            let playerRank: Rank = "unranked";
            const winRate = Math.round(player.win_rate * 100);

            return {
              ...player,
              position: index + 1,
              win_rate: winRate + "%",
            };
          }
        );

        setPlayers(enhancedPlayers);
      } catch (error) {
        console.error("Error fetching leaderboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const renderTopPlayer = (player: RankedPlayer) => {
    const medalColors = {
      1: "border-orange text-orange",
      2: "border-[#C0C0C0] text-[#C0C0C0]",
      3: "border-[#CD7F32] text-[#CD7F32]",
    };

    return (
      <Card
        top
        key={player.username}
        className="bg-wisteria flex flex-col items-center p-6 transition-transform hover:scale-[1.02]"
      >
        <div className="relative mb-4">
          <div className="absolute -top-6 -right-6">
        {/* <RankIcon rank={player.rank} height={44} width={44} /> */}
          </div>
          <div
        className={`w-20 h-20  overflow-hidden border-4 ${
          medalColors[player.position as keyof typeof medalColors] ||
          "border-foreground"
        }`}
          >
        <Avatar
          avatar={player.avatar}
          showBorder={false}
          size="xl"
          isLink
          className="w-full h-full"
        />
          </div>
          <div
        className={`absolute -bottom-3 -right-3 w-8 h-8  flex items-center justify-center bg-background ${
          medalColors[player.position as keyof typeof medalColors]
        }`}
          >
        {player.position}
          </div>
        </div>

        <h3 className="text-lg font-medium text-white mb-1 truncate max-w-full">
          {player.username}
        </h3>
        
        {/* Level progress bar */}
        <div className="relative w-full h-6 bg-white border-2 border-white flex items-center mt-2 mb-3">
          <div
        className="h-full bg-orange"
        style={{ width: `${player.xp_progress}%` }}
          ></div>
          <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-medium text-background">
          Level {player.level} - {player.xp_progress}%
        </span>
          </div>
        </div>

        <div className="w-full grid grid-cols-2 gap-2 text-center">
          <div className="bg-wine p-2 ">
        <p className="text-xl text-foreground/70">XP</p>
        <p className="text-lg text-orange">{player.xp}</p>
          </div>
          <div className="bg-wine p-2 ">
        <p className="text-xl text-foreground/70">Win Rate</p>
        <p className="text-lg text-foreground">{player.win_rate}</p>
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="bg-background w-full h-full p-4 sm:p-6">
      {isLoading ? (
        <div className="flex items-center justify-center h-[80vh]">
          <div className="text-xl text-foreground">Loading leaderboard...</div>
        </div>
      ) : (
        <>
          {/* Top 3 Players */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {players.slice(0, 3).map((player) => renderTopPlayer(player))}
          </div>

          {/* Remaining Players List */}
          <Card top className="bg-wine p-4">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Ranking
            </h2>
            <ScrollableContents className="h-[calc(100vh-400px)] scrollbar-thin scrollbar-thumb-Thunder">
              <div className="space-y-2">
                {players.slice(3).map((player) => (
                  <div
                    key={player.username}
                    className="bg-wisteria p-4 flex items-center gap-4 hover:bg-[#4a3a5a] transition-colors"
                  >
                    <div className="w-8 h-8  bg-wine flex items-center justify-center text-foreground">
                      {player.position}
                    </div>
                    <div className="relative">
                      <Avatar
                        avatar={player.avatar}
                        size="md"
                        showBorder={true}
                        isLink
                        borderClassName="border-2 border-[#58406b]"
                      />
                      <div className="absolute -bottom-1 -right-1">
                        {/* <RankIcon rank={player.rank} height={24} width={24} /> */}
                      </div>
                    </div>
                    <div className="flex-1 ">
                      <h3 className="text-xl text-white ">{player.username}</h3>
                      <div className="relative h-6 bg-white border-2 border-white flex items-center mt-1">
                        {/* Progress bar */}
                        <div
                          className="h-full bg-orange"
                          style={{ width: `${player.xp_progress}%` }}
                        ></div>

                        {/* Level text - centered */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xl font-medium text-background">
                            Level {player.level} - {player.xp_progress}%
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-4 text-right">
                      <div>
                        <p className="text-xl text-foreground/70 flex justify-center">XP</p>
                        <p className="text-xl text-orange flex justify-center">{player.xp}</p>
                      </div>
                      <div>
                        <p className="text-xl text-foreground/70 flex justify-center">Win Rate</p>
                        <p className="text-xl text-foreground flex justify-center">
                          {player.win_rate}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollableContents>
          </Card>
        </>
      )}
    </div>
  );
}

export default RankPage;
