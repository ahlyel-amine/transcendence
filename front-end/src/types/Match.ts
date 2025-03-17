
export type Rank = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'radiant' | 'unranked';


interface Match {
    id: string;
    player_1_username: string;
    player_2_username: string;
    player_1_avatar: string;
    player_2_avatar: string;
    player1_score: string;
    player2_score: string;
    time: string;
}

export default Match;