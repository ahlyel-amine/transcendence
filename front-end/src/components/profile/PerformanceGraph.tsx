
import React from "react"
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"

interface Match {
  playerAvatar: string
  opponentAvatar: string
  score: string
  time: string
}

interface PerformanceGraphProps {
  matches: Match[]
}

const calculatePerformanceMetrics = (matches: Match[]) => {
  let skillProgression = 1
  let totalWins = 0
  let totalGames = 0

  return matches
    .map((match, index) => {
      const [playerScore, opponentScore] = match.score.split(":").map(Number)
      const isWin = playerScore > opponentScore

      totalWins += isWin ? 1 : 0
      totalGames += 1

      skillProgression += isWin ? 0.1 : -0.05
      skillProgression = Math.max(1, Math.min(10, skillProgression))

      const winRatio = (totalWins / totalGames) * 100

      return {
        id: `game-${index}`,
        name: `Game ${index + 1}`,
        skillValue: Number(skillProgression.toFixed(2)),
        performance: Math.round(winRatio),
        score: match.score,
        time: match.time,
        isWin,
      }
    })
    .reverse()
}

export default function PerformanceGraph({ matches }: PerformanceGraphProps) {
  const data = calculatePerformanceMetrics(matches)

  const CustomDot = (props: any) => {
    const { cx, cy, payload } = props
    const win = payload.isWin

    return (
      <svg
        key={payload.id}
        x={cx - 4}
        y={cy - 4}
        width="8"
        height="8"
      >
        <rect x="0" y="0" width="8" height="8" fill={win ? "#73b06f" : "#f26434"} />
      </svg>
    )
  }

  return (
    <div className="p-6 bg-wine ">
      {/* Legend */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange " />
          <span className="font-pixel text-sm text-foreground ">ping pong</span>
        </div>
        <div className="font-pixel text-xs text-foreground  opacity-60">Performance over time</div>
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
        <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-foreground /20" />
        <div className="absolute left-0 bottom-0 right-0 h-[2px] bg-foreground /20" />

        {/* Graph */}
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <XAxis
              dataKey="name"
              stroke="#73b06f"
              tick={{ fill: "#ebdbb2", fontSize: 8, fontFamily: '"Press Start 2P"' }}
              tickLine={{ stroke: "#73b06f" }}
              axisLine={{ stroke: "#73b06f" }}
            />
            <YAxis
              stroke="#73b06f"
              tick={{ fill: "#ebdbb2", fontSize: 8, fontFamily: '"Press Start 2P"' }}
              tickLine={{ stroke: "#73b06f" }}
              axisLine={{ stroke: "#73b06f" }}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload
                  return (
                    <div className="bg-background border-2 border-green p-2">
                      <p className="font-pixel text-xs text-foreground ">Skill: {data.skillValue.toFixed(2)}</p>
                      <p className="font-pixel text-xs text-orange ">{data.performance}% Win Rate</p>
                      <p className="font-pixel text-xs text-[#73b06f]">{data.score}</p>
                      <p className="font-pixel text-xs text-foreground ">{data.time}</p>
                    </div>
                  )
                }
                return null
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
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-[#73b06f]" />
          <span className="font-pixel text-xs text-foreground ">Win</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-orange " />
          <span className="font-pixel text-xs text-foreground ">Loss</span>
        </div>
      </div>
    </div>
  )
}

