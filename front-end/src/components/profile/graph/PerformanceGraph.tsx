import { Card } from "@/components/shared/Card"
import { useMatches } from "@/store/MatchStore"
import { useProfile } from "@/store/profileStore"
import Match from "@/types/Match"
import UserProfile from "@/types/UserProfile"
import moment from "moment"
import React from "react"
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"

interface PerformanceGraphProps {
  matches: Match[]
}


export default function PerformanceGraph({ matches }: PerformanceGraphProps) {
  
  const { isWin } = useMatches()
  const userProfile = useProfile().userProfile?.username
  const calculatePerformanceMetrics = (matches: Match[]) => {
    let totalXp = 0
    
    const op: Match[] = [...matches].reverse()
    return op
      .map((match, index) => {
        const Win = isWin(match)
        totalXp += Win ? 50 : 0
        
        if(userProfile == match.player_1_username)
          {
            
          }
          return {
            id: `game-${index}`,
            name: `Game ${index + 1}`,
            xp: totalXp,
            scorePlayer: match.player1_score, 
            scoreopponent: match.player2_score,
            time: match.time,
            Win,
          }
        })
      
  }
  if (matches.length === 0) {
    return (
      <Card top className="flex flex-col justify-center  p-6 h-[364px] bg-wine shadow-lg">
        <h3 className="text-lg flex justify-center font-semibold text-foreground">Performance Progress</h3>
        <p className="text-sm justify-center items-center flex text-foreground opacity-70 mt-2">No matches played yet</p>
      </Card>
    )
  }
  const data = calculatePerformanceMetrics(matches)

  const CustomDot = (props: any) => {
    const { cx, cy, payload } = props
    const win = payload.Win

    return (
      <svg
        key={payload.id}
        x={cx - 6}
        y={cy - 6}
        width="14"
        height="14"
      >
        <circle 
          cx="6" 
          cy="6" 
          r="5" 
          fill={win ? "#73B06F" : "#F74202"} 
          stroke="#fff" 
          strokeWidth="2"
          opacity={0.9}
        />
      </svg>
    )
  }

  return (
    <Card top className="p-6 bg-wine h-[364px] shadow-lg">
      {/* Title and Legend */}
      <div className="mb-4">
        <h3 className="text-lg flex font-semibold text-foreground mb-2">Performance Progress</h3>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-sm bg-orange" />
            <span className="text-sm text-foreground">XP Progress</span>
          </div>
          <div className="text-xs text-foreground opacity-70">Experience points earned over games</div>
        </div>
      </div>

      {/* Graph Container with Improved Background */}
      <div 
        className="relative h-[250px] w-full rounded-md overflow-hidden"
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
          boxShadow: "inset 0 0 10px rgba(0,0,0,0.3)",
        }}
      >
        {/* Axis Lines */}
        <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-foreground/30" />
        <div className="absolute left-0 bottom-0 right-0 h-[2px] bg-foreground/30" />

        {/* Graph */}
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 15, right: 15, left: 10, bottom: 15 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#73b06f40" />
            <XAxis
              dataKey="name"
              stroke="#73b06f"
              tick={{ fill: "#ebdbb2" }}
              tickLine={{ stroke: "#73b06f" }}
              axisLine={{ stroke: "#73b06f" }}
              label={{ 
                value: "Game History", 
                position: "insideBottom", 
                offset: -5, 
                fill: "#ebdbb2",
                fontSize: 12
              }}
            />
            <YAxis
              stroke="#73b06f"
              tick={{ fill: "#ebdbb2" }}
              tickLine={{ stroke: "#73b06f" }}
              axisLine={{ stroke: "#73b06f" }}
              label={{ 
                value: "Experience Points", 
                angle: -90, 
                position: "insideLeft", 
                fill: "#ebdbb2",
                fontSize: 12
              }}
              domain={[0, 'dataMax + 50']}
            />
            <Tooltip
              cursor={{ stroke: '#ffffff50', strokeWidth: 1 }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload
                  return (
                    <div className="bg-background border-2 border-green p-3 rounded-md shadow-md">
                      <p className="text-sm font-bold text-orange mb-1">{data.xp} XP</p>
                      <div className="h-px w-full bg-foreground/20 mb-2"></div>
                      <p className="text-xs text-foreground">Match Score: <span className={data.Win ? "text-green" : "text-orange"}>{data.scorePlayer}-{data.scoreopponent}</span></p>
                      <p className="text-xs text-foreground">{moment(data.time).fromNow()}</p>
                      <p className="text-xs font-semibold mt-1" style={{ color: data.Win ? '#73b06f' : '#f26434' }}>
                        {data.Win ? "Victory (+50 XP)" : "Defeat"}
                      </p>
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
              strokeWidth={3}
              dot={CustomDot}
              isAnimationActive={true}
              animationDuration={800}
              activeDot={{ r: 8, stroke: '#fff', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Graph Legend */}
      <div className="mt-5 flex justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green" />
          <span className="text-xs text-foreground">Win (+50 XP)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-orange" />
          <span className="text-xs text-foreground">Loss (no XP)</span>
        </div>
      </div>
    </Card>
  )
}