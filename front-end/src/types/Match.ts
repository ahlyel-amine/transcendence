
export type Rank = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'radiant' | 'unranked';

interface Match {
    id: string;
    playerAvatar: string;
    opponentAvatar: string;
    score: string;
    time: string;
}

export default Match;