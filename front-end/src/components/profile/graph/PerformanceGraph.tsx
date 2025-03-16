import Match from "@/types/Match"
import React from "react"
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"

interface PerformanceGraphProps {
  matches: Match[]
}

const calculatePerformanceMetrics = (matches: Match[]) => {
  let totalXp = 0

  return matches
    .map((match, index) => {
      const isWin = match.scorePlayer > match.scoreopponent
      
      totalXp += isWin ? 10 : 2
      
      return {
        id: `game-${index}`,
        name: `Game ${index + 1}`,
        xp: totalXp,
        scorePlayer: match.scorePlayer,
        scoreopponent: match.scoreopponent,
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
        x={cx - 6}
        y={cy - 6}
        width="12"
        height="12"
      >
        <circle cx="6" cy="6" r="5" fill={win ? "#73b06f" : "#f26434"} stroke="#fff" strokeWidth="1" />
      </svg>
    )
  }

  return (
    <div className="p-6 bg-wine ">
      {/* Legend */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange " />
          <span className="text-sm text-foreground">XP Progress</span>
        </div>
        <div className="text-xs text-foreground opacity-60">Experience points over games</div>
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
          <LineChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <XAxis
              dataKey="name"
              stroke="#73b06f"
              tick={{ fill: "#ebdbb2"}}
              tickLine={{ stroke: "#73b06f" }}
              axisLine={{ stroke: "#73b06f" }}
              label={{ value: "Games", position: "insideBottom", offset: -5, fill: "#ebdbb2" }}
            />
            <YAxis
              stroke="#73b06f"
              tick={{ fill: "#ebdbb2" }}
              tickLine={{ stroke: "#73b06f" }}
              axisLine={{ stroke: "#73b06f" }}
              label={{ value: "XP", angle: -90, position: "insideLeft", fill: "#ebdbb2" }}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload
                  return (
                    <div className="bg-background border-2 border-green p-2">
                      <p className="text-xs text-orange">{data.xp} XP</p>
                      <p className="text-xs text-foreground">Score: {data.scorePlayer}-{data.scoreopponent}</p>
                      <p className="text-xs text-foreground">{data.time}</p>
                      <p className="text-xs text-[#73b06f]">{data.isWin ? "Victory" : "Defeat"}</p>
                    </div>
                  )
                }
                return null
              }}
            />
            <Line
              type="monotone"
              dataKey="xp"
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
          <div className="w-3 h-3 rounded-full bg-green" />
          <span className="text-xs text-foreground">Win (+10 XP)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange" />
          <span className="text-xs text-foreground">Loss (+2 XP)</span>
        </div>
      </div>
    </div>
  )
}