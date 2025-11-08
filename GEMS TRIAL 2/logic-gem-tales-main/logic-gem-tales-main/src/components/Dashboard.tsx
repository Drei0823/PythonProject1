import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Trophy, Clock, Target, TrendingUp, Gem, BookOpen, ShoppingBag, Settings, Play, Award } from 'lucide-react';
import { useGameState } from '@/hooks/useGameState';
import { CharacterDisplay } from '@/components/CharacterDisplay';
import { ACHIEVEMENTS, Achievement } from '@/types/achievements';
import { PlayerStats } from '@/types/game';
import { formatTime } from '@/lib/leaderboardStorage';
import { getLeaderboardEntries } from '@/lib/leaderboardStorage';

interface DashboardProps {
  onBack: () => void;
  onPlay: () => void;
  onPractice: () => void;
  onShop: () => void;
  onSettings: () => void;
  onEnterLevel: (levelId: number) => void;
}

const LEVEL_NAMES = {
  1: 'Equation Dungeon',
  2: 'Algebraic Forest',
  3: 'Village of Values',
};

export const Dashboard = ({
  onBack,
  onPlay,
  onPractice,
  onShop,
  onSettings,
  onEnterLevel,
}: DashboardProps) => {
  const { gameState } = useGameState();
  const [playerStats, setPlayerStats] = useState<PlayerStats | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [topPlayers, setTopPlayers] = useState<any[]>([]);

  useEffect(() => {
    // Load stats from gameState
    const stats = gameState.stats || {
      totalGemsEarned: gameState.gems,
      gemsByLevel: { level1: 0, level2: 0, level3: 0 },
      gemsByDifficulty: { easy: 0, medium: 0, hard: 0 },
      accuracy: { equations: 0, functions: 0, overall: 0 },
      completionTimes: {},
      fastestTime: {},
      puzzlesCompleted: { equations: 0, functions: 0, total: 0 },
      practiceSessionsCompleted: 0,
      hintsUsed: 0,
    };

    // Merge with leaderboard data if available
    if (gameState.leaderboardData) {
      stats.fastestTime = {
        level1: gameState.leaderboardData.levelCompletionTimes.level1,
        level2: gameState.leaderboardData.levelCompletionTimes.level2,
        level3: gameState.leaderboardData.levelCompletionTimes.level3,
        overall: Math.min(
          gameState.leaderboardData.levelCompletionTimes.level1 || Infinity,
          gameState.leaderboardData.levelCompletionTimes.level2 || Infinity,
          gameState.leaderboardData.levelCompletionTimes.level3 || Infinity
        ),
      };
    }

    setPlayerStats(stats);

    // Calculate achievements
    const unlockedAchievements = gameState.achievements || [];
    const calculatedAchievements = ACHIEVEMENTS.map((ach) => {
      let progress = 0;
      let unlocked = unlockedAchievements.includes(ach.id);

      switch (ach.id) {
        case 'first-50-gems':
        case 'first-100-gems':
        case 'first-250-gems':
          progress = Math.min(gameState.gems, ach.maxProgress);
          break;
        case 'level-1-complete':
          progress = gameState.completedPuzzles.level1 ? 1 : 0;
          break;
        case 'level-2-complete':
          progress = gameState.completedPuzzles.level2 ? 1 : 0;
          break;
        case 'level-3-complete':
          progress = gameState.completedPuzzles.level3 ? 1 : 0;
          break;
        case 'all-levels-complete':
          progress = [gameState.completedPuzzles.level1, gameState.completedPuzzles.level2, gameState.completedPuzzles.level3].filter(Boolean).length;
          break;
        case 'level-under-5-min':
        case 'level-under-3-min':
          const fastest = stats.fastestTime.overall || Infinity;
          const threshold = ach.id === 'level-under-5-min' ? 5 * 60 * 1000 : 3 * 60 * 1000;
          progress = fastest < threshold ? 1 : 0;
          break;
        case 'practice-session':
        case '10-practice-sessions':
          progress = Math.min(stats.practiceSessionsCompleted, ach.maxProgress);
          break;
        default:
          progress = unlocked ? ach.maxProgress : 0;
      }

      if (!unlocked && progress >= ach.maxProgress) {
        unlocked = true;
      }

      return {
        ...ach,
        progress,
        unlocked,
        unlockedAt: unlocked ? (unlockedAchievements.includes(ach.id) ? Date.now() : undefined) : undefined,
      };
    });

    setAchievements(calculatedAchievements);

    // Load top players for comparison
    const entries = getLeaderboardEntries();
    setTopPlayers(entries.slice(0, 5));
  }, [gameState]);

  const getCompletionPercentage = () => {
    const completed = [
      gameState.completedPuzzles.level1,
      gameState.completedPuzzles.level2,
      gameState.completedPuzzles.level3,
    ].filter(Boolean).length;
    return Math.round((completed / 3) * 100);
  };

  const getNextUnlockedLevel = () => {
    if (!gameState.completedPuzzles.level1) return 1;
    if (!gameState.completedPuzzles.level2) return 2;
    if (!gameState.completedPuzzles.level3) return 3;
    return 1; // All completed, return to first
  };

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalCount = achievements.length;

  return (
    <div className="min-h-screen p-4 relative overflow-hidden animate-fade-in">
      {/* Background */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: 'url(/home-background.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="absolute inset-0 bg-black/40" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button onClick={onBack} variant="outline" className="border-accent/30">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-4xl font-bold text-foreground animate-float flex items-center gap-3">
            <Trophy className="w-8 h-8" />
            Dashboard
          </h1>
        </div>

        {/* Top Section - Player Profile & Summary */}
        <Card className="p-6 bg-card/90 backdrop-blur border-2 border-accent/30 mb-6">
          <div className="grid md:grid-cols-3 gap-6">
            {/* Avatar & Name */}
            <div className="flex items-center gap-4">
              <div className="w-24">
                <CharacterDisplay avatar={gameState.avatar} equippedItems={gameState.equippedItems || {}} size="small" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">{gameState.playerName || 'Student'}</h2>
                <p className="text-sm text-muted-foreground">Adventurer</p>
              </div>
            </div>

            {/* Gem Counter */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
                <Gem className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Gems</p>
                <p className="text-3xl font-bold text-gem">{gameState.gems}</p>
              </div>
            </div>

            {/* Level Progress */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Target className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Progress</p>
                <p className="text-3xl font-bold text-foreground">{getCompletionPercentage()}%</p>
              </div>
            </div>
          </div>

          {/* Level Progress Staircase */}
          <div className="mt-6 pt-6 border-t border-accent/20">
            <p className="text-sm font-semibold text-muted-foreground mb-4">Level Progress</p>
            <div className="flex gap-4">
              {[1, 2, 3].map((levelId) => {
                const isUnlocked = gameState.unlockedLevels.includes(levelId);
                const isCompleted = gameState.completedPuzzles[`level${levelId}` as keyof typeof gameState.completedPuzzles];
                const fastestTime = playerStats?.fastestTime[`level${levelId}` as 'level1' | 'level2' | 'level3'];
                
                return (
                  <div
                    key={levelId}
                    className={`flex-1 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                      isCompleted
                        ? 'bg-green-500/20 border-green-400/50 shadow-glow'
                        : isUnlocked
                        ? 'bg-blue-500/20 border-blue-400/50'
                        : 'bg-gray-500/20 border-gray-400/50 opacity-50'
                    }`}
                    onClick={() => isUnlocked && onEnterLevel(levelId)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-lg">Level {levelId}</span>
                      {isCompleted && <span className="text-green-400">✓</span>}
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{LEVEL_NAMES[levelId as keyof typeof LEVEL_NAMES]}</p>
                    {fastestTime && (
                      <div className="flex items-center gap-1 text-xs text-accent">
                        <Clock className="w-3 h-3" />
                        <span>{formatTime(fastestTime)}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Middle Section - Detailed Statistics */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Statistics Card */}
          <Card className="p-6 bg-card/90 backdrop-blur border-2 border-accent/30">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-6 h-6" />
              Statistics
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Overall Accuracy</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-4 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-primary rounded-full transition-all"
                      style={{ width: `${playerStats?.accuracy.overall || 0}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold">{playerStats?.accuracy.overall || 0}%</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Equations</p>
                  <p className="font-bold">{playerStats?.accuracy.equations || 0}%</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Functions</p>
                  <p className="font-bold">{playerStats?.accuracy.functions || 0}%</p>
                </div>
              </div>
              <div className="pt-4 border-t border-accent/20">
                <p className="text-sm text-muted-foreground mb-2">Puzzles Completed</p>
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-center p-2 bg-background/50 rounded">
                    <p className="text-xs text-muted-foreground">Equations</p>
                    <p className="font-bold">{playerStats?.puzzlesCompleted.equations || 0}</p>
                  </div>
                  <div className="text-center p-2 bg-background/50 rounded">
                    <p className="text-xs text-muted-foreground">Functions</p>
                    <p className="font-bold">{playerStats?.puzzlesCompleted.functions || 0}</p>
                  </div>
                  <div className="text-center p-2 bg-background/50 rounded">
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="font-bold">{playerStats?.puzzlesCompleted.total || 0}</p>
                  </div>
                </div>
              </div>
              {playerStats?.fastestTime.overall && (
                <div className="pt-4 border-t border-accent/20">
                  <p className="text-sm text-muted-foreground mb-1">Fastest Completion</p>
                  <div className="flex items-center gap-2 text-accent">
                    <Clock className="w-5 h-5" />
                    <span className="font-bold text-lg">{formatTime(playerStats.fastestTime.overall)}</span>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Achievements Card */}
          <Card className="p-6 bg-card/90 backdrop-blur border-2 border-accent/30">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Award className="w-6 h-6" />
              Achievements ({unlockedCount}/{totalCount})
            </h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`p-3 rounded-lg border transition-all ${
                    achievement.unlocked
                      ? 'bg-green-500/20 border-green-400/50'
                      : 'bg-background/50 border-accent/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <p className={`font-semibold ${achievement.unlocked ? 'text-green-400' : 'text-foreground'}`}>
                        {achievement.name}
                      </p>
                      <p className="text-xs text-muted-foreground">{achievement.description}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-primary rounded-full transition-all"
                            style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {achievement.progress}/{achievement.maxProgress}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Lower Section - Quick Navigation */}
        <Card className="p-6 bg-card/90 backdrop-blur border-2 border-accent/30 mb-6">
          <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button
              onClick={() => onEnterLevel(getNextUnlockedLevel())}
              className="bg-gradient-primary hover:shadow-glow text-lg py-6 h-auto"
              size="lg"
            >
              <Play className="w-5 h-5 mr-2" />
              Play
            </Button>
            <Button
              onClick={onPractice}
              className="bg-secondary hover:bg-secondary/80 text-lg py-6 h-auto"
              size="lg"
            >
              <BookOpen className="w-5 h-5 mr-2" />
              Practice
            </Button>
            <Button
              onClick={onShop}
              className="bg-secondary hover:bg-secondary/80 text-lg py-6 h-auto"
              size="lg"
            >
              <ShoppingBag className="w-5 h-5 mr-2" />
              Shop
            </Button>
            <Button
              onClick={onSettings}
              className="bg-secondary hover:bg-secondary/80 text-lg py-6 h-auto"
              size="lg"
            >
              <Settings className="w-5 h-5 mr-2" />
              Settings
            </Button>
          </div>
        </Card>

        {/* Optional Comparison Panel */}
        {topPlayers.length > 0 && (
          <Card className="p-6 bg-card/90 backdrop-blur border-2 border-accent/30">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Trophy className="w-6 h-6" />
              Top Players
            </h3>
            <div className="space-y-2">
              {topPlayers.slice(0, 5).map((player, index) => (
                <div
                  key={player.id}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    player.playerName === gameState.playerName
                      ? 'bg-accent/20 border-2 border-accent/50'
                      : 'bg-background/50 border border-accent/20'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center font-bold text-white">
                    {index + 1}
                  </div>
                  <img
                    src={`/${player.avatar}-character.png`}
                    alt={player.avatar}
                    className="w-10 h-10 rounded-full border-2 border-accent/30"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div className="flex-1">
                    <p className="font-semibold">
                      {player.playerName}
                      {player.playerName === gameState.playerName && ' (You)'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {player.totalGems} gems • Level {player.levelCompleted}
                    </p>
                  </div>
                  {player.fastestTime && (
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Fastest</p>
                      <p className="text-sm font-bold text-accent">{formatTime(player.fastestTime)}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Floating particles */}
        <div className="fixed inset-0 pointer-events-none z-0">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={`particle-${i}`}
              className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-ping opacity-50"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.3}s`,
                animationDuration: `${2 + Math.random()}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

