import { useState, useEffect } from 'react';
import { GameState } from '@/types/game';
import { loadGameState, saveGameState, defaultGameState } from '@/lib/gameStorage';

export const useGameState = () => {
  const [gameState, setGameState] = useState<GameState>(defaultGameState);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const state = loadGameState();
    setGameState(state);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      saveGameState(gameState);
    }
  }, [gameState, isLoading]);

  const updateGameState = (updates: Partial<GameState>) => {
    setGameState((prev) => ({ ...prev, ...updates }));
  };

  const addGems = (amount: number) => {
    setGameState((prev) => ({ ...prev, gems: prev.gems + amount }));
  };

  const spendGems = (amount: number): boolean => {
    if (gameState.gems >= amount) {
      setGameState((prev) => ({ ...prev, gems: prev.gems - amount }));
      return true;
    }
    return false;
  };

  const unlockLevel = (levelId: number, cost: number): boolean => {
    if (gameState.gems >= cost && !gameState.unlockedLevels.includes(levelId)) {
      setGameState((prev) => ({
        ...prev,
        gems: prev.gems - cost,
        unlockedLevels: [...prev.unlockedLevels, levelId],
      }));
      return true;
    }
    return false;
  };

  return {
    gameState,
    updateGameState,
    addGems,
    spendGems,
    unlockLevel,
    isLoading,
  };
};
