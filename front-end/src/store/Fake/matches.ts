import Match from "@/types/Match"


const seededRandom = (seed: number) => {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

const generateRandomScore = (isWin: boolean, random: () => number): string => {
  const winnerScore = Math.floor(random() * 5) + 11 // 11 to 15
  const loserScore = Math.floor(random() * 10) // 0 to 9
  return isWin ? `${winnerScore}:${loserScore}` : `${loserScore}:${winnerScore}`
}

const generateRandomTime = (index: number): string => {
  const units = ["min", "hour", "day", "week"]
  const unit = units[Math.floor(index / 3) % units.length]
  const value = Math.floor(index / 2) + 1
  return `${value} ${unit}${value > 1 ? "s" : ""} ago`
}


export const generateFakeMatches = (count: number, userId: number): Match[] => {
  const random = seededRandom(userId)
  const userSkill = 0.4 + random() * 0.4 

  return Array.from({ length: count }, (_, i) => {
    const isWin = random() < userSkill
    const score = generateRandomScore(isWin, random)
    const [playerScore, opponentScore] = score.split(':')
    
    return {
      id: `match-${userId}-${i}`,
      player_1_username: `Player ${userId}`,
      player_2_username: `Opponent ${i}`,
      player_1_avatar: `https://api.dicebear.com/6.x/pixel-art/svg?seed=player${userId}&backgroundColor=d1d4f9`,
      player_2_avatar: `https://api.dicebear.com/6.x/pixel-art/svg?seed=opponent${i}&backgroundColor=c0aede`,
      player1_score: playerScore,
      player2_score: opponentScore,
      time: generateRandomTime(i),
    }
  })
}

export const generatePerformanceData = (matches: Match[], userId: number) => {
  const random = seededRandom(userId)
  let skillProgression = 1000 + random() * 500 
  let totalWins = 0
  let totalGames = 0

  return matches
    .map((match, index) => {
      const isWin = match.player1_score > match.player2_score

      totalWins += isWin ? 1 : 0
      totalGames += 1

      const consistency = 0.5 + random() * 0.5
      const eloChange = isWin
        ? Math.floor(random() * 20 * consistency) + 10
        : -Math.floor(random() * 15 * consistency) - 5

      skillProgression += eloChange
      skillProgression = Math.max(100, Math.min(2000, skillProgression))

      const winRatio = (totalWins / totalGames) * 100

      return {
        id: `game-${index}`,
        name: `Game ${index + 1}`,
        skillValue: skillProgression,
        performance: Math.round(winRatio),
        scorePlayer: match.player1_score,
        scoreopponent: match.player2_score,
        time: match.time,
        isWin,
      }
    })
    .reverse()
}

export const calculateStats = (matches: Match[]) => {
  const totalMatches = matches.length
  const wins = matches.filter((match) => {
    return Number(match.player1_score) > Number(match.player2_score)
  }).length

  let currentStreak = 0
  let maxStreak = 0
  let lastResult: boolean | null = null

  matches.forEach((match) => {
    const isWin = Number(match.player1_score) > Number(match.player2_score)

    if (isWin === lastResult) {
      currentStreak++
    } else {
      currentStreak = 1
    }

    if (isWin && currentStreak > maxStreak) {
      maxStreak = currentStreak
    }

    lastResult = isWin
  })

  return {
    winStreaks: maxStreak,
    matchesPlayed: totalMatches,
    winRate: ((wins / totalMatches) * 100).toFixed(1),
    elo: Math.floor(1000 + (wins / totalMatches) * 1000),
  }
}
