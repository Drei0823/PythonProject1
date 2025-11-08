import { useState, useEffect, useRef } from 'react';
import { IntroCinematic } from '@/components/IntroCinematic';
import { CharacterSelection } from '@/components/CharacterSelection';
import { HomeHub } from '@/components/HomeHub';
import { DungeonLevel } from '@/components/levels/DungeonLevel';
import { ForestLevel } from '@/components/levels/ForestLevel';
import { VillageLevel } from '@/components/levels/VillageLevel';
import { Shop } from '@/components/Shop';
import { PracticeMenu, PracticeConfig } from '@/components/PracticeMenu';
import { PracticeSession, PracticeResults } from '@/components/PracticeSession';
import { PracticeSummary } from '@/components/PracticeSummary';
import { Dashboard } from '@/components/Dashboard';
import { Settings } from '@/components/Settings';
import { GemHarvest } from '@/components/GemHarvest';
import { useGameState } from '@/hooks/useGameState';
import { useTheme } from '@/hooks/useTheme';
import { useAudioManager } from '@/hooks/useAudioManager';
import { AvatarType } from '@/types/game';
import { toast } from 'sonner';
import { saveLeaderboardEntry } from '@/lib/leaderboardStorage';
import { LeaderboardEntry } from '@/types/leaderboard';
import { updateStatsAfterLevel, updateStatsAfterPractice, checkAchievements } from '@/lib/statsTracker';
import { ACHIEVEMENTS } from '@/types/achievements';
import { ItemSlot } from '@/types/game';

type Screen = 'intro' | 'character-select' | 'home' | 'level-1' | 'level-2' | 'level-3' | 'shop' | 'profile' | 'settings' | 'practice-menu' | 'practice-session' | 'practice-summary' | 'dashboard' | 'gem-harvest';

const Index = () => {
  const { gameState, updateGameState, addGems, spendGems, unlockLevel, isLoading } = useGameState();
  const { theme } = useTheme(); // Initialize theme system
  const { setMusicEnabled, setMusicVolume } = useAudioManager();
  const [currentScreen, setCurrentScreen] = useState<Screen>('intro');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [hasSeenIntro, setHasSeenIntro] = useState(false);
  const [practiceConfig, setPracticeConfig] = useState<PracticeConfig | null>(null);
  const [practiceResults, setPracticeResults] = useState<PracticeResults | null>(null);
  const levelStartTimeRef = useRef<number>(0);
  const currentLevelRef = useRef<number>(0);

  // Sync audio manager with game state on load
  useEffect(() => {
    if (!isLoading) {
      setMusicEnabled(gameState.settings.musicEnabled);
      setMusicVolume(gameState.settings.musicVolume ?? 0.6);
    }
  }, [isLoading, gameState.settings.musicEnabled, gameState.settings.musicVolume, setMusicEnabled, setMusicVolume]);

  // Auto-prompt for harvest when gems reach zero
  useEffect(() => {
    if (gameState.gems === 0 && currentScreen === 'home' && !isLoading) {
      // Show a toast notification after a short delay
      const timer = setTimeout(() => {
        toast.info('Out of gems? Visit the Gem Harvest Area to collect more!', {
          duration: 5000,
          action: {
            label: 'Harvest Now',
            onClick: () => setCurrentScreen('gem-harvest'),
          },
        });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [gameState.gems, currentScreen, isLoading]);
  const currentDifficultyRef = useRef<'easy' | 'medium' | 'hard' | null>(null);

  // Check if intro has been seen before (stored in localStorage)
  useEffect(() => {
    if (!isLoading) {
      const introSeen = localStorage.getItem('gems_intro_seen');
      if (introSeen === 'true') {
        setHasSeenIntro(true);
        if (gameState.avatar && gameState.playerName) {
          setCurrentScreen('home');
        } else {
          setCurrentScreen('character-select');
        }
      }
    }
  }, [isLoading, gameState.avatar, gameState.playerName]);

  const handleIntroComplete = () => {
    localStorage.setItem('gems_intro_seen', 'true');
    setHasSeenIntro(true);
    setIsTransitioning(false);
    setCurrentScreen('character-select');
  };

  const handleCharacterSelect = (avatar: AvatarType) => {
    updateGameState({ avatar, playerName: `Student_${Date.now()}` });
    setCurrentScreen('home');
  };

  const handlePurchaseItem = (itemId: string, cost: number): boolean => {
    // Prevent negative gem balance
    if (cost > 0 && gameState.gems < cost) {
      return false;
    }

    const alreadyOwned = gameState.ownedItems?.[itemId] === true;

    // If already owned, do not charge again
    if (cost > 0 && !alreadyOwned) {
      spendGems(cost);
    }

    // Add to ownedItems if not already there (permanent ownership)
    if (!alreadyOwned) {
      updateGameState({
        ownedItems: {
          ...(gameState.ownedItems || {}),
          [itemId]: true,
        },
      });
    }

    return true;
  };

  const handleEquipItem = (itemId: string, slot: ItemSlot) => {
    const equippedItems = { ...(gameState.equippedItems || {}) };
    // Unequip any existing item in this slot
    equippedItems[slot] = itemId;
    updateGameState({ equippedItems });
  };

  const handleUnequipItem = (slot: ItemSlot) => {
    const equippedItems = { ...(gameState.equippedItems || {}) };
    delete equippedItems[slot];
    updateGameState({ equippedItems });
  };

  const handleEquipSet = (items: EquippedItems) => {
    updateGameState({ equippedItems: items });
  };

  const handleEnterLevel = (levelId: number) => {
    setIsTransitioning(false);
    levelStartTimeRef.current = Date.now();
    currentLevelRef.current = levelId;
    currentDifficultyRef.current = null; // Will be set when difficulty is selected
    if (levelId === 1) {
      setCurrentScreen('level-1');
    } else if (levelId === 2) {
      setCurrentScreen('level-2');
    } else if (levelId === 3) {
      setCurrentScreen('level-3');
    }
  };

  const handleLevelComplete = (gemsEarned: number, difficulty?: 'easy' | 'medium' | 'hard', completionTime?: number) => {
    // Award gems
    addGems(gemsEarned);
    
    // Track level completion time
    const levelId = currentLevelRef.current;
    const levelDifficulty = difficulty || currentDifficultyRef.current || 'easy';
    const timeSpent = completionTime || (Date.now() - levelStartTimeRef.current);
    
    // Mark level as completed
    const completedKey = `level${levelId}` as 'level1' | 'level2' | 'level3';
    const completedPuzzles = {
      ...gameState.completedPuzzles,
      [completedKey]: true,
    };
    
    // Update leaderboard data in game state
    const leaderboardData = gameState.leaderboardData || {
      levelCompletionTimes: {},
      highestDifficulty: 'easy' as const,
      lastLevelCompleted: 0,
    };
    
    const levelKey = `level${levelId}` as 'level1' | 'level2' | 'level3';
    const existingTime = leaderboardData.levelCompletionTimes[levelKey];
    
    // Update if this is faster or first completion
    if (!existingTime || timeSpent < existingTime) {
      leaderboardData.levelCompletionTimes[levelKey] = timeSpent;
    }
    
    // Update highest difficulty
    const difficultyRank = { easy: 1, medium: 2, hard: 3 }[levelDifficulty];
    const currentRank = { easy: 1, medium: 2, hard: 3 }[leaderboardData.highestDifficulty];
    if (difficultyRank > currentRank) {
      leaderboardData.highestDifficulty = levelDifficulty;
    }
    
    // Update last level completed
    if (levelId > leaderboardData.lastLevelCompleted) {
      leaderboardData.lastLevelCompleted = levelId;
    }
    
    // Update stats
    const statsUpdate = updateStatsAfterLevel(
      { ...gameState, completedPuzzles },
      levelId,
      levelDifficulty,
      gemsEarned,
      timeSpent
    );
    
    // Check achievements
    const newGameState = {
      ...gameState,
      completedPuzzles,
      leaderboardData,
      ...statsUpdate,
    };
    const newAchievements = checkAchievements(newGameState);
    
    // Update game state
    updateGameState({
      completedPuzzles,
      leaderboardData,
      ...statsUpdate,
      achievements: newAchievements,
    });
    
    // Show achievement notifications
    const previousAchievements = gameState.achievements || [];
    const newlyUnlocked = newAchievements.filter(id => !previousAchievements.includes(id));
    if (newlyUnlocked.length > 0) {
      setTimeout(() => {
        newlyUnlocked.forEach((achId) => {
          const achievement = ACHIEVEMENTS.find(a => a.id === achId);
          if (achievement) {
            toast.success(`Achievement Unlocked: ${achievement.name} ${achievement.icon}`, {
              duration: 3000,
            });
          }
        });
      }, 1000);
    }
    
    // Save to leaderboard
    const fastestTime = Object.values(leaderboardData.levelCompletionTimes).reduce((min, time) => 
      time < min ? time : min, 
      timeSpent
    );
    
    const leaderboardEntry: LeaderboardEntry = {
      id: `${gameState.playerName}-${Date.now()}`,
      playerName: gameState.playerName,
      avatar: gameState.avatar,
      totalGems: gameState.gems + gemsEarned,
      highestDifficulty: leaderboardData.highestDifficulty,
      fastestTime: fastestTime,
      levelCompleted: leaderboardData.lastLevelCompleted,
      timestamp: Date.now(),
    };
    
    saveLeaderboardEntry(leaderboardEntry);
    
    // Show success message
    toast.success(`Level Complete! You earned ${gemsEarned} gems! ✨`, {
      duration: 2000,
    });
    
    // Start fade-out transition
    setIsTransitioning(true);
    
    // Smoothly return to home screen after a brief delay for celebratory feedback
    setTimeout(() => {
      setCurrentScreen('home');
      // Reset transition state after home screen is visible
      setTimeout(() => {
        setIsTransitioning(false);
      }, 300);
    }, 800); // Delay to allow fade-out and show gem award
  };
  
  const handleStartPractice = (config: PracticeConfig) => {
    setPracticeConfig(config);
    setCurrentScreen('practice-session');
  };
  
  const handlePracticeComplete = (results: PracticeResults) => {
    // Update stats after practice
    const statsUpdate = updateStatsAfterPractice(gameState, {
      correct: results.correct,
      total: results.totalQuestions,
    });
    
    // Check achievements
    const newGameState = {
      ...gameState,
      ...statsUpdate,
    };
    const newAchievements = checkAchievements(newGameState);
    
    // Update game state
    updateGameState({
      ...statsUpdate,
      achievements: newAchievements,
    });
    
    // Show achievement notifications
    const previousAchievements = gameState.achievements || [];
    const newlyUnlocked = newAchievements.filter(id => !previousAchievements.includes(id));
    if (newlyUnlocked.length > 0) {
      setTimeout(() => {
        newlyUnlocked.forEach((achId) => {
          const achievement = ACHIEVEMENTS.find(a => a.id === achId);
          if (achievement) {
            toast.success(`Achievement Unlocked: ${achievement.name} ${achievement.icon}`, {
              duration: 3000,
            });
          }
        });
      }, 1000);
    }
    
    setPracticeResults(results);
    setCurrentScreen('practice-summary');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-dungeon flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl font-bold text-foreground animate-pulse mb-4">GEMS</div>
          <div className="text-muted-foreground">Loading your adventure...</div>
        </div>
      </div>
    );
  }

  // Show intro cinematic first time only
  if (currentScreen === 'intro' && !hasSeenIntro) {
    return (
      <div className={`transition-opacity duration-500 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        <IntroCinematic onComplete={handleIntroComplete} />
      </div>
    );
  }

  if (currentScreen === 'character-select') {
    return (
      <div className={`transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        <CharacterSelection onSelect={handleCharacterSelect} />
      </div>
    );
  }

  if (currentScreen === 'home') {
    return (
      <div className={`transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        <HomeHub
          gems={gameState.gems}
          unlockedLevels={gameState.unlockedLevels}
          onUnlockLevel={unlockLevel}
          onEnterLevel={handleEnterLevel}
          onOpenShop={() => setCurrentScreen('shop')}
          onOpenProfile={() => setCurrentScreen('profile')}
          onOpenSettings={() => setCurrentScreen('settings')}
          onOpenPractice={() => setCurrentScreen('practice-menu')}
          onOpenLeaderboard={() => setCurrentScreen('dashboard')}
          onOpenHarvest={() => setCurrentScreen('gem-harvest')}
        />
      </div>
    );
  }
  
  if (currentScreen === 'practice-menu') {
    return (
      <PracticeMenu
        onBack={() => setCurrentScreen('home')}
        onStart={handleStartPractice}
      />
    );
  }
  
  if (currentScreen === 'practice-session' && practiceConfig) {
    return (
      <PracticeSession
        config={practiceConfig}
        onBack={() => setCurrentScreen('practice-menu')}
        onComplete={handlePracticeComplete}
      />
    );
  }
  
  if (currentScreen === 'practice-summary' && practiceResults) {
    return (
      <PracticeSummary
        results={practiceResults}
        onBack={() => {
          setPracticeResults(null);
          setPracticeConfig(null);
          setCurrentScreen('home');
        }}
        onPracticeAgain={() => {
          setPracticeResults(null);
          setCurrentScreen('practice-menu');
        }}
      />
    );
  }
  
  if (currentScreen === 'dashboard') {
    return (
      <Dashboard
        onBack={() => setCurrentScreen('home')}
        onPlay={() => {
          const nextLevel = gameState.completedPuzzles.level1 ? 
                           (gameState.completedPuzzles.level2 ? 3 : 2) : 1;
          handleEnterLevel(nextLevel);
        }}
        onPractice={() => setCurrentScreen('practice-menu')}
        onShop={() => setCurrentScreen('shop')}
        onSettings={() => setCurrentScreen('settings')}
        onEnterLevel={handleEnterLevel}
      />
    );
  }

  if (currentScreen === 'level-1') {
    return (
      <div className={`transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        <DungeonLevel
          onBack={() => {
            setIsTransitioning(false);
            setCurrentScreen('home');
          }}
          onComplete={handleLevelComplete}
          gems={gameState.gems}
          onSpendGems={spendGems}
        />
      </div>
    );
  }

  if (currentScreen === 'level-2') {
    return (
      <div className={`transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        <ForestLevel
          onBack={() => {
            setIsTransitioning(false);
            setCurrentScreen('home');
          }}
          onComplete={handleLevelComplete}
          gems={gameState.gems}
          onSpendGems={spendGems}
        />
      </div>
    );
  }

  if (currentScreen === 'level-3') {
    return (
      <div className={`transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        <VillageLevel
          onBack={() => {
            setIsTransitioning(false);
            setCurrentScreen('home');
          }}
          onComplete={handleLevelComplete}
          gems={gameState.gems}
          onSpendGems={spendGems}
        />
      </div>
    );
  }

  if (currentScreen === 'shop') {
    return (
      <Shop
        gems={gameState.gems}
        avatar={gameState.avatar}
        ownedItems={gameState.ownedItems || {}}
        equippedItems={gameState.equippedItems || {}}
        onBack={() => setCurrentScreen('home')}
        onPurchase={handlePurchaseItem}
        onEquipItem={handleEquipItem}
        onUnequipItem={handleUnequipItem}
        onEquipSet={handleEquipSet}
      />
    );
  }

  if (currentScreen === 'settings') {
    return (
      <Settings
        onBack={() => setCurrentScreen('home')}
        musicEnabled={gameState.settings.musicEnabled}
        musicVolume={gameState.settings.musicVolume ?? 0.6}
        onToggleMusic={(enabled) => {
          updateGameState({
            settings: {
              ...gameState.settings,
              musicEnabled: enabled,
            },
          });
        }}
        onVolumeChange={(volume) => {
          updateGameState({
            settings: {
              ...gameState.settings,
              musicVolume: volume,
            },
          });
        }}
      />
    );
  }

  if (currentScreen === 'gem-harvest') {
    return (
      <GemHarvest
        onBack={() => setCurrentScreen('home')}
        onCollectGems={(amount) => {
          addGems(amount);
          toast.success(`+${amount} Gems collected! 💎`);
        }}
        gems={gameState.gems}
      />
    );
  }

  return <div>Coming soon...</div>;
};

export default Index;
