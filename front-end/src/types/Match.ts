
export type Rank = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'radiant' | 'unranked';

interface Match {
    id: string;
    playerUsername: string;
    opponentUsername: string;
    playerAvatar: string;
    opponentAvatar: string;
    scorePlayer: string;
    scoreopponent: string;
    time: string;
}

export default Match;