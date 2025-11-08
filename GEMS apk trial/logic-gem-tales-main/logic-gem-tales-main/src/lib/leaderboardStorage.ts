import { LeaderboardEntry, LeaderboardFilter, TimeFilter } from '@/types/leaderboard';

const STORAGE_KEY = 'gems_leaderboard';
const CACHE_KEY = 'gems_leaderboard_cache';

// For now, we'll use localStorage. Later, this can be extended to sync with Firestore
export const saveLeaderboardEntry = (entry: LeaderboardEntry): void => {
  try {
    const entries = getLeaderboardEntries();
    
    // Check if entry with same player name exists
    const existingIndex = entries.findIndex(e => e.playerName === entry.playerName);
    
    if (existingIndex >= 0) {
      // Update existing entry if this one is better
      const existing = entries[existingIndex];
      if (
        entry.totalGems > existing.totalGems ||
        entry.levelCompleted > existing.levelCompleted ||
        (entry.levelCompleted === existing.levelCompleted && entry.fastestTime < existing.fastestTime)
      ) {
        entries[existingIndex] = entry;
      }
    } else {
      // Add new entry
      entries.push(entry);
    }
    
    // Sort by gems (descending), then by level completed (descending), then by fastest time (ascending)
    entries.sort((a, b) => {
      if (b.totalGems !== a.totalGems) return b.totalGems - a.totalGems;
      if (b.levelCompleted !== a.levelCompleted) return b.levelCompleted - a.levelCompleted;
      return a.fastestTime - b.fastestTime;
    });
    
    // Keep only top 100 entries
    const topEntries = entries.slice(0, 100);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(topEntries));
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data: topEntries, timestamp: Date.now() }));
  } catch (error) {
    console.error('Failed to save leaderboard entry:', error);
  }
};

export const getLeaderboardEntries = (): LeaderboardEntry[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const entries = JSON.parse(stored);
      
      // Migrate old player names that start with "Player_" to "Student"
      let needsUpdate = false;
      const migratedEntries = entries.map((entry: LeaderboardEntry) => {
        if (entry.playerName && entry.playerName.startsWith('Player_')) {
          needsUpdate = true;
          return { ...entry, playerName: 'Student' };
        }
        return entry;
      });
      
      // If migration occurred, save the updated entries
      if (needsUpdate) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migratedEntries));
        localStorage.setItem(CACHE_KEY, JSON.stringify({ data: migratedEntries, timestamp: Date.now() }));
        return migratedEntries;
      }
      
      return entries;
    }
  } catch (error) {
    console.error('Failed to load leaderboard entries:', error);
  }
  return [];
};

export const getCachedLeaderboard = (): { data: LeaderboardEntry[]; timestamp: number } | null => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (error) {
    console.error('Failed to load cached leaderboard:', error);
  }
  return null;
};

export const getFilteredLeaderboard = (
  entries: LeaderboardEntry[],
  filter: LeaderboardFilter,
  timeFilter: TimeFilter,
  currentPlayerName?: string
): LeaderboardEntry[] => {
  let filtered = [...entries];

  // Apply time filter
  if (timeFilter === 'week') {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    filtered = filtered.filter(entry => entry.timestamp >= weekAgo);
  }

  // Apply friend filter (for now, just show all - can be enhanced with friend system later)
  // if (filter === 'friends') {
  //   // Filter to show only friends
  // }

  // Sort again after filtering
  filtered.sort((a, b) => {
    if (b.totalGems !== a.totalGems) return b.totalGems - a.totalGems;
    if (b.levelCompleted !== a.levelCompleted) return b.levelCompleted - a.levelCompleted;
    return a.fastestTime - b.fastestTime;
  });

  return filtered;
};

// Helper to determine difficulty rank
export const getDifficultyRank = (difficulty: 'easy' | 'medium' | 'hard'): number => {
  return difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3;
};

// Helper to format time
export const formatTime = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

