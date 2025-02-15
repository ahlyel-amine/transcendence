import React, { useCallback, useState } from "react"
import InfiniteScroll from "../shared/InfiniteScroll"

interface Match {
  id: string
  playerAvatar: string
  opponentAvatar: string
  score: string
  time: string
}


interface MatchesSidebarProps {
  matchesTogether: number
  winsAgainst: number
  matches: Match[]
}

function MatchesSidebar({ matchesTogether, winsAgainst, matches: initialMatches }: MatchesSidebarProps) {
  const [matches, setMatches] = useState<Match[]>(initialMatches)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)

  const isWin = (score: string) => {
    const [player, opponent] = score.split(":").map(Number)
    return player > opponent
  }

  const loadMore = useCallback(() => {
    const newMatches = [...matches]
    const startIndex = page * 3

    for (let i = 0; i < 3; i++) {
      const index = startIndex + i
      newMatches.push({
        id: `sidebar-match-${index}`,
        playerAvatar: `https://api.dicebear.com/6.x/pixel-art/svg?seed=sidebarplayer${index}&backgroundColor=d1d4f9`,
        opponentAvatar: `https://api.dicebear.com/6.x/pixel-art/svg?seed=sidebaropponent${index}&backgroundColor=c0aede`,
        score: Math.random() > 0.5 ? "11:8" : "8:11",
        time: `${index + 1} min ago`,
      })
    }

    setMatches(newMatches)
    setPage((p) => p + 1)

    if (page >= 10) {
      setHasMore(false)
    }
  }, [page, matches])

  const renderMatch = (match: Match) => (
    <div key={match.id} className="flex items-center justify-between bg-[#58406b] border-t-2 border-[#73b06f]/20">
      <div className="flex items-center gap-3 sm:gap-4 p-2 sm:p-4">
        <div className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-[#73b06f]/20 overflow-hidden">
          <img
            src={match.playerAvatar || "/images/avatar.svg"}
            alt="Player"
            className="w-full h-full object-cover pixelated"
          />
        </div>
        <span className={`font-pixel text-base sm:text-lg ${isWin(match.score) ? "text-[#73b06f]" : "text-orange "}`}>
          {match.score}
        </span>
        <div className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-[#73b06f]/20 overflow-hidden">
          <img
            src={match.opponentAvatar || "/images/avatar.svg"}
            alt="Opponent"
            className="w-full h-full object-cover pixelated"
          />
        </div>
      </div>
      <span className="font-pixel text-[10px] sm:text-xs text-foreground /60 pr-2 sm:pr-4">{match.time}</span>
    </div>
  )

  return (
    <div className="flex flex-col h-full bg-wine ">
      {/* Matches Together */}
      <div className="p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center border-b-2 border-[#73b06f]/20">
        <div className="font-pixel text-4xl sm:text-5xl md:text-6xl text-white mb-4 relative">
          <div className="relative">
            <span className="relative text-white shadow-white drop-shadow-2xl drop-shadow-white ">{matchesTogether}</span>
          </div>
        </div>
        <div className="font-pixel text-xs sm:text-sm text-[#73b06f]">Matches Together</div>
      </div>

      {/* Wins Against */}
      <div className="p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center border-b-2 border-[#73b06f]/20">
        <div className="font-pixel text-4xl sm:text-5xl md:text-6xl text-white mb-4 relative">
          <div className="relative">
            <span className="relative shadow-red drop-shadow-2xl">{winsAgainst}</span>
            {/* <div className="absolute -left-1 -top-1 text-white/20">{winsAgainst}</div> */}
          </div>
        </div>
        <div className="font-pixel text-xs sm:text-sm text-[#73b06f]">Wins Against</div>
      </div>

      
{/* Matches Against with Infinite Scroll */}
<div className="flex flex-col md:col-span-2 lg:col-span-1 h-[500px]  border-2 border-[#73b06f]/20 bg-[#3a2a47] overflow-hidden">
        <h3 className="font-pixel text-lg text-foreground  p-3">Match History88</h3>
        <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-green scrollbar-track-[#3a2a47]">
          <InfiniteScroll
            items={matches}
            renderItem={renderMatch}
            onLoadMore={loadMore}
            hasMore={hasMore}
            className="space-y-2 px-3 pb-3"
          />
        </div>
      </div>
      </div>
  )
}

export default MatchesSidebar;