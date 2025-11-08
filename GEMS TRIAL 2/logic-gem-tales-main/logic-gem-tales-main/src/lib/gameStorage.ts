import { GameState } from '@/types/game';

const STORAGE_KEY = 'gems_game_state';

export const defaultGameState: GameState = {
  playerName: '',
  avatar: 'male',
  gems: 150,
  unlockedLevels: [1],
  completedPuzzles: {
    level1: false,
    level2: false,
    level3: false,
  },
  inventory: [],
  ownedItems: {},
  equippedItems: {},
  settings: {
    soundEnabled: true,
    musicEnabled: true,
    musicVolume: 0.6,
  },
};

export const saveGameState = (state: GameState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save game state:', error);
  }
};

export const loadGameState = (): GameState => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const state = { ...defaultGameState, ...JSON.parse(stored) };
      
      let needsSave = false;
      
      // Migrate old player names that start with "Player_" to "Student"
      if (state.playerName && state.playerName.startsWith('Player_')) {
        state.playerName = 'Student';
        needsSave = true;
      }
      
      // Migrate old settings to include musicVolume if missing
      if (state.settings && state.settings.musicVolume === undefined) {
        state.settings.musicVolume = 0.6;
        needsSave = true;
      }
      
      // Migrate old ownedItems array format to object format
      if (Array.isArray(state.ownedItems)) {
        const oldArray = state.ownedItems as unknown as string[];
        const newObject: Record<string, boolean> = {};
        oldArray.forEach((itemId) => {
          newObject[itemId] = true;
        });
        state.ownedItems = newObject;
        needsSave = true;
      }
      
      // Ensure ownedItems is an object
      if (!state.ownedItems || typeof state.ownedItems !== 'object' || Array.isArray(state.ownedItems)) {
        state.ownedItems = {};
        needsSave = true;
      }
      
      // Save the updated state if migration occurred
      if (needsSave) {
        saveGameState(state);
      }
      
      return state;
    }
  } catch (error) {
    console.error('Failed to load game state:', error);
  }
  return defaultGameState;
};

export const resetGameState = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};
