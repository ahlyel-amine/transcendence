export interface GameSettings {
  player1Color: string;
  player2Color: string;
  lightOffsets: {
    x: number;
    y: number;
    z: number;
  };
  pixelSize: number;
}


export interface Leaderboard {
  username: string;
  level: number;
  avatar: string;
  xp: number;
  xp_progress: number;
  win_rate: number;
}
