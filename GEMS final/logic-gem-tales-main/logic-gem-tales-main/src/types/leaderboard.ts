export interface LeaderboardEntry {
  id: string;
  playerName: string;
  avatar: 'male' | 'female';
  totalGems: number;
  highestDifficulty: 'easy' | 'medium' | 'hard';
  fastestTime: number; // milliseconds
  levelCompleted: number; // highest level completed (1, 2, or 3)
  timestamp: number; // when the entry was created/updated
}

export type LeaderboardFilter = 'global' | 'friends';
export type TimeFilter = 'week' | 'alltime';

