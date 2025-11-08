import { GameState, PlayerStats } from '@/types/game';
import { ACHIEVEMENTS } from '@/types/achievements';

/**
 * Updates player stats after completing a level
 */
export const updateStatsAfterLevel = (
  gameState: GameState,
  levelId: number,
  difficulty: 'easy' | 'medium' | 'hard',
  gemsEarned: number,
  completionTime: number,
  accuracy: number = 100
): Partial<GameState> => {
  const stats = gameState.stats || getDefaultStats(gameState.gems);

  // Update gems
  stats.totalGemsEarned += gemsEarned;
  const levelKey = `level${levelId}` as 'level1' | 'level2' | 'level3';
  stats.gemsByLevel[levelKey] += gemsEarned;
  stats.gemsByDifficulty[difficulty] += gemsEarned;

  // Update completion times
  if (!stats.completionTimes[levelKey]) {
    stats.completionTimes[levelKey] = {};
  }
  const existingTime = stats.completionTimes[levelKey]![difficulty];
  if (!existingTime || completionTime < existingTime) {
    stats.completionTimes[levelKey]![difficulty] = completionTime;
  }

  // Update fastest time
  const currentFastest = stats.fastestTime[levelKey];
  if (!currentFastest || completionTime < currentFastest) {
    stats.fastestTime[levelKey] = completionTime;
    
    // Update overall fastest
    const allTimes = Object.values(stats.fastestTime).filter(t => t !== undefined) as number[];
    if (allTimes.length > 0) {
      stats.fastestTime.overall = Math.min(...allTimes);
    }
  }

  // Update accuracy (simplified - would need more detailed tracking for better accuracy)
  const currentAccuracy = stats.accuracy.overall;
  stats.accuracy.overall = currentAccuracy > 0 
    ? (currentAccuracy + accuracy) / 2 
    : accuracy;
  stats.accuracy.equations = stats.accuracy.equations > 0
    ? (stats.accuracy.equations + accuracy) / 2
    : accuracy;
  stats.accuracy.functions = stats.accuracy.functions > 0
    ? (stats.accuracy.functions + accuracy) / 2
    : accuracy;

  return { stats };
};

/**
 * Updates stats after completing a practice session
 */
export const updateStatsAfterPractice = (
  gameState: GameState,
  results: { correct: number; total: number }
): Partial<GameState> => {
  const stats = gameState.stats || getDefaultStats(gameState.gems);
  
  stats.practiceSessionsCompleted += 1;
  stats.puzzlesCompleted.total += results.total;
  
  // Update accuracy based on practice results
  const sessionAccuracy = (results.correct / results.total) * 100;
  stats.accuracy.overall = stats.accuracy.overall > 0
    ? (stats.accuracy.overall + sessionAccuracy) / 2
    : sessionAccuracy;

  return { stats };
};

/**
 * Checks and unlocks achievements based on current game state
 */
export const checkAchievements = (gameState: GameState): string[] => {
  const unlocked = gameState.achievements || [];
  const stats = gameState.stats || getDefaultStats(gameState.gems);
  const newUnlocks: string[] = [];

  for (const achievement of ACHIEVEMENTS) {
    if (unlocked.includes(achievement.id)) continue;

    let shouldUnlock = false;

    switch (achievement.id) {
      case 'first-50-gems':
      case 'first-100-gems':
      case 'first-250-gems':
        shouldUnlock = gameState.gems >= achievement.maxProgress;
        break;
      case 'level-1-complete':
        shouldUnlock = gameState.completedPuzzles.level1;
        break;
      case 'level-2-complete':
        shouldUnlock = gameState.completedPuzzles.level2;
        break;
      case 'level-3-complete':
        shouldUnlock = gameState.completedPuzzles.level3;
        break;
      case 'all-levels-complete':
        shouldUnlock = gameState.completedPuzzles.level1 &&
                       gameState.completedPuzzles.level2 &&
                       gameState.completedPuzzles.level3;
        break;
      case 'level-under-5-min':
        shouldUnlock = stats.fastestTime.overall !== undefined &&
                       stats.fastestTime.overall < 5 * 60 * 1000;
        break;
      case 'level-under-3-min':
        shouldUnlock = stats.fastestTime.overall !== undefined &&
                       stats.fastestTime.overall < 3 * 60 * 1000;
        break;
      case 'perfect-accuracy':
        // Would need to track per-level accuracy
        shouldUnlock = stats.accuracy.overall >= 100;
        break;
      case 'hard-difficulty':
        shouldUnlock = gameState.leaderboardData?.highestDifficulty === 'hard';
        break;
      case 'practice-session':
        shouldUnlock = stats.practiceSessionsCompleted >= 1;
        break;
      case '10-practice-sessions':
        shouldUnlock = stats.practiceSessionsCompleted >= 10;
        break;
    }

    if (shouldUnlock) {
      newUnlocks.push(achievement.id);
    }
  }

  return [...unlocked, ...newUnlocks];
};

/**
 * Gets default stats structure
 */
export const getDefaultStats = (currentGems: number): PlayerStats => ({
  totalGemsEarned: currentGems,
  gemsByLevel: { level1: 0, level2: 0, level3: 0 },
  gemsByDifficulty: { easy: 0, medium: 0, hard: 0 },
  accuracy: { equations: 0, functions: 0, overall: 0 },
  completionTimes: {},
  fastestTime: {},
  puzzlesCompleted: { equations: 0, functions: 0, total: 0 },
  practiceSessionsCompleted: 0,
  hintsUsed: 0,
});

