import Match from "@/types/Match";
import UserProfile from "@/types/UserProfile";
import React from "react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

interface lineGraghProps {
  matches: Match[];
  userStats?:UserProfile
}

const calculatePerformanceMetrics = (
  matches: Match[],
  userStats?: lineGraghProps["userStats"]
) => {
  let skillProgression = 1;
  let totalWins = 0;
  let totalGames = 0;
  let cumulativeXP = userStats?.xp || 0;
  let currentLevel = userStats?.level || 1;
  const XP_PER_WIN = 10;
  const XP_PER_LOSS = 2;
  const XP_PER_LEVEL = 100;

  return matches
    .map((match, index) => {
      // Determine if the current user won the match (assuming player_1 is the current user)
      const isWin =
        parseInt(match.scorePlayer) > parseInt(match.scoreopponent);

      // Update statistics
      totalWins += isWin ? 1 : 0;
      totalGames += 1;

      // Calculate XP gained for this match
      const matchXP = isWin ? XP_PER_WIN : XP_PER_LOSS;
      cumulativeXP += matchXP;

      // Calculate level based on XP
      currentLevel = Math.floor(cumulativeXP / XP_PER_LEVEL) + 1;

      // Calculate win ratio
      const winRatio = (totalWins / totalGames) * 100;

      // Update skill progression (skill increases more with wins, decreases less with losses)
      skillProgression += isWin ? 0.1 : -0.05;
      skillProgression = Math.max(1, Math.min(10, skillProgression));

      return {
        id: `game-${index}`,
        name: `Game ${index + 1}`,
        skillValue: skillProgression,
        performance: Math.round(winRatio),
        scorePlayer: match.scorePlayer,
        scoreopponent: match.scoreopponent,
        playerUsername: match.playerUsername,
        opponentUsername: match.opponentUsername,
        time: new Date(match.time).toLocaleString(),
        isWin,
        xp: cumulativeXP,
        level: currentLevel,
        xpProgress: cumulativeXP % XP_PER_LEVEL,
        xpToNextLevel: XP_PER_LEVEL - (cumulativeXP % XP_PER_LEVEL),
      };
    })
    .reverse();
};

export default function lineGragh({
  matches,
  userStats,
}: lineGraghProps) {
  const data = calculatePerformanceMetrics(matches, userStats);

  const CustomDot = (props: any) => {
    const { cx, cy, payload } = props;
    const win = payload.isWin;

    return (
      <svg key={payload.id} x={cx - 4} y={cy - 4} width="8" height="8">
        <rect
          x="0"
          y="0"
          width="8"
          height="8"
          fill={win ? "#73b06f" : "#f26434"}
        />
      </svg>
    );
  };

  return (
    <div className="p-6 bg-wine">
      {/* Header with Level Info */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange" />
          <span className="text-sm text-foreground">Performance</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-xs text-foreground opacity-70">
            Level {userStats?.level || 1}
          </div>
          <div className="h-2 w-24 bg-background/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-orange"
              style={{
                width: `${parseFloat(userStats?.xp_progress || "0") * 100}%`,
              }}
            />
          </div>
          <div className="text-xs text-foreground opacity-70">
            {userStats?.xp || 0} XP
          </div>
        </div>
      </div>

      {/* Graph Container with Checkerboard Pattern */}
      <div
        className="relative h-[200px] w-full"
        style={{
          background: `
            linear-gradient(45deg, #322947 25%, transparent 25%),
            linear-gradient(-45deg, #322947 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #322947 75%),
            linear-gradient(-45deg, transparent 75%, #322947 75%)
          `,
          backgroundColor: "#58406b",
          backgroundSize: "20px 20px",
          backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
        }}
      >
        {/* Axis Lines */}
        <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-foreground/20" />
        <div className="absolute left-0 bottom-0 right-0 h-[2px] bg-foreground/20" />

        {/* Graph */}
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
          >
            <XAxis
              dataKey="name"
              stroke="#73b06f"
              tick={{ fill: "#ebdbb2" }}
              tickLine={{ stroke: "#73b06f" }}
              axisLine={{ stroke: "#73b06f" }}
            />
            <YAxis
              stroke="#73b06f"
              tick={{ fill: "#ebdbb2" }}
              tickLine={{ stroke: "#73b06f" }}
              axisLine={{ stroke: "#73b06f" }}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-background border-2 border-green p-2">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-medium text-foreground">
                          Match Details
                        </span>
                        <span className="text-xs text-foreground opacity-70">
                          {data.time}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-foreground/10">
                        <span className="text-xs text-foreground">
                          {data.playerUsername}
                        </span>
                        <span className="text-xs font-medium text-foreground">
                          {data.scorePlayer}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 mb-2 border-b border-foreground/10">
                        <span className="text-xs text-foreground">
                          {data.opponentUsername}
                        </span>
                        <span className="text-xs font-medium text-foreground">
                          {data.scoreopponent}
                        </span>
                      </div>
                      <p className="text-xs text-foreground">
                        Level: {data.level}
                      </p>
                      <p className="text-xs text-foreground">XP: {data.xp}</p>
                      <p className="text-xs text-orange">
                        {data.performance}% Win Rate
                      </p>
                      <p className="text-xs text-foreground">
                        Skill: {data.skillValue.toFixed(2)}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Line
              type="monotone"
              dataKey="performance"
              stroke="#f26434"
              strokeWidth={2}
              dot={CustomDot}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Graph Legend */}
      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green" />
          <span className="text-xs text-foreground">Win</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-orange" />
          <span className="text-xs text-foreground">Loss</span>
        </div>
        <div className="flex items-center justify-end">
          <span className="text-xs text-foreground opacity-70">
            Rank: {userStats?.rank || "Unranked"}
          </span>
        </div>
      </div>
    </div>
  );
}
