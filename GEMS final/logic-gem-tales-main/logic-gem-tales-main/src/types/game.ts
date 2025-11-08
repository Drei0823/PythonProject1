export type AvatarType = 'male' | 'female';

export interface PlayerStats {
  totalGemsEarned: number;
  gemsByLevel: {
    level1: number;
    level2: number;
    level3: number;
  };
  gemsByDifficulty: {
    easy: number;
    medium: number;
    hard: number;
  };
  accuracy: {
    equations: number; // percentage
    functions: number;
    overall: number;
  };
  completionTimes: {
    level1?: {
      easy?: number;
      medium?: number;
      hard?: number;
    };
    level2?: {
      easy?: number;
      medium?: number;
      hard?: number;
    };
    level3?: {
      easy?: number;
      medium?: number;
      hard?: number;
    };
  };
  fastestTime: {
    level1?: number;
    level2?: number;
    level3?: number;
    overall?: number;
  };
  puzzlesCompleted: {
    equations: number;
    functions: number;
    total: number;
  };
  practiceSessionsCompleted: number;
  hintsUsed: number;
}

export type ItemSlot = 'hat' | 'cloak' | 'weapon' | 'accessory' | 'robe';

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
  slot: ItemSlot;
  gender: 'male' | 'female' | 'both';
}

export interface EquippedItems {
  hat?: string;
  cloak?: string;
  weapon?: string;
  accessory?: string;
  robe?: string;
}

export interface GameState {
  playerName: string;
  avatar: AvatarType;
  gems: number;
  unlockedLevels: number[];
  completedPuzzles: {
    level1: boolean;
    level2: boolean;
    level3: boolean;
  };
  inventory: string[];
  ownedItems: Record<string, boolean>; // Item IDs that player owns: { "itemId": true, "otherItem": false }
  equippedItems: EquippedItems; // Currently equipped items
  settings: {
    soundEnabled: boolean;
    musicEnabled: boolean;
    musicVolume: number; // 0 to 1, default 0.6
  };
  leaderboardData?: {
    levelCompletionTimes: {
      level1?: number; // milliseconds
      level2?: number;
      level3?: number;
    };
    highestDifficulty: 'easy' | 'medium' | 'hard';
    lastLevelCompleted: number;
  };
  stats?: PlayerStats;
  achievements?: string[]; // Array of unlocked achievement IDs
}

export interface Puzzle {
  id: string;
  equation: string;
  solution: number;
  difficulty: 'easy' | 'medium' | 'hard';
  hints: string[];
  restrictions?: string[];
}

export interface LevelInfo {
  id: number;
  name: string;
  theme: string;
  unlockCost: number;
  description: string;
  color: string;
}
