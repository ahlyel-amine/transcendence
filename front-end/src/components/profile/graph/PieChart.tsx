import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import Match from "@/types/Match";

interface WinRatePieChartProps {
  matches: Match[];
}

export default function WinRatePieChart({ matches }: WinRatePieChartProps) {
  const winCount = matches.filter(match => match.player1_score > match.player2_score).length;
  const lossCount = matches.length - winCount;
  const winPercentage = matches.length > 0 ? Math.round((winCount / matches.length) * 100) : 0;
  
  const pieData = [
    { name: 'Win', value: winCount, color: '#73b06f' },
    { name: 'Loss', value: lossCount, color: '#f26434' },
  ];

  return (
    <div className="flex flex-col items-center">
      <h3 className="text-sm font-medium text-foreground mb-2">Win/Loss Ratio</h3>
      
      <div className="relative h-[180px] w-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={70}
              paddingAngle={2}
              dataKey="value"
              stroke="transparent"
              startAngle={90}
              endAngle={450}
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-background border-2 border-green p-2">
                      <p className="text-xs text-foreground">{payload[0].name}: {payload[0].value}</p>
                    </div>
                  );
                }
                return null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center Stats */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
          <p className="text-3xl font-bold text-foreground">{winPercentage}%</p>
          <p className="text-xs text-foreground/60">Win Rate</p>
        </div>
      </div>

      {/* Graph Legend */}
      <div className="mt-4 grid grid-cols-2 gap-4 w-full">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green" />
          <span className="text-xs text-foreground">Win ({winCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-orange" />
          <span className="text-xs text-foreground">Loss ({lossCount})</span>
        </div>
      </div>
    </div>
  );
}