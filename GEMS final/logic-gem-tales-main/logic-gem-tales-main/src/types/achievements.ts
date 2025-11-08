export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: string;
  progress: number;
  maxProgress: number;
  unlocked: boolean;
  unlockedAt?: number; // timestamp
  category: 'gems' | 'levels' | 'time' | 'accuracy' | 'puzzles';
}

export const ACHIEVEMENTS: Omit<Achievement, 'progress' | 'unlocked' | 'unlockedAt'>[] = [
  {
    id: 'first-50-gems',
    name: 'First 50 Gems',
    description: 'Collect your first 50 gems',
    icon: '💎',
    requirement: 'Earn 50 gems',
    maxProgress: 50,
    category: 'gems',
  },
  {
    id: 'first-100-gems',
    name: 'Gem Collector',
    description: 'Collect 100 gems',
    icon: '💎💎',
    requirement: 'Earn 100 gems',
    maxProgress: 100,
    category: 'gems',
  },
  {
    id: 'first-250-gems',
    name: 'Gem Master',
    description: 'Collect 250 gems',
    icon: '💎💎💎',
    requirement: 'Earn 250 gems',
    maxProgress: 250,
    category: 'gems',
  },
  {
    id: 'level-1-complete',
    name: 'Dungeon Explorer',
    description: 'Complete Level 1',
    icon: '🔥',
    requirement: 'Complete Equation Dungeon',
    maxProgress: 1,
    category: 'levels',
  },
  {
    id: 'level-2-complete',
    name: 'Forest Wanderer',
    description: 'Complete Level 2',
    icon: '🌲',
    requirement: 'Complete Algebraic Forest',
    maxProgress: 1,
    category: 'levels',
  },
  {
    id: 'level-3-complete',
    name: 'Village Sage',
    description: 'Complete Level 3',
    icon: '🏰',
    requirement: 'Complete Village of Values',
    maxProgress: 1,
    category: 'levels',
  },
  {
    id: 'all-levels-complete',
    name: 'Master of All Realms',
    description: 'Complete all levels',
    icon: '👑',
    requirement: 'Complete all 3 levels',
    maxProgress: 3,
    category: 'levels',
  },
  {
    id: 'level-under-5-min',
    name: 'Speed Demon',
    description: 'Complete a level under 5 minutes',
    icon: '⚡',
    requirement: 'Complete any level in under 5 minutes',
    maxProgress: 1,
    category: 'time',
  },
  {
    id: 'level-under-3-min',
    name: 'Lightning Fast',
    description: 'Complete a level under 3 minutes',
    icon: '⚡⚡',
    requirement: 'Complete any level in under 3 minutes',
    maxProgress: 1,
    category: 'time',
  },
  {
    id: 'perfect-accuracy',
    name: 'Perfect Score',
    description: 'Complete a level with 100% accuracy',
    icon: '🎯',
    requirement: 'Complete a level without any incorrect answers',
    maxProgress: 1,
    category: 'accuracy',
  },
  {
    id: 'hard-difficulty',
    name: 'Hard Mode Champion',
    description: 'Complete a level on Hard difficulty',
    icon: '💪',
    requirement: 'Complete any level on Hard difficulty',
    maxProgress: 1,
    category: 'levels',
  },
  {
    id: 'practice-session',
    name: 'Dedicated Student',
    description: 'Complete a practice session',
    icon: '📚',
    requirement: 'Finish a practice mode session',
    maxProgress: 1,
    category: 'puzzles',
  },
  {
    id: '10-practice-sessions',
    name: 'Practice Master',
    description: 'Complete 10 practice sessions',
    icon: '📚📚',
    requirement: 'Complete 10 practice sessions',
    maxProgress: 10,
    category: 'puzzles',
  },
];

