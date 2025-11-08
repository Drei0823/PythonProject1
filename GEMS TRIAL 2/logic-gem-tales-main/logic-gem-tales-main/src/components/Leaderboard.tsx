import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Trophy, Users, Clock, Globe, Filter } from 'lucide-react';
import { LeaderboardEntry, LeaderboardFilter, TimeFilter } from '@/types/leaderboard';
import { getLeaderboardEntries, getFilteredLeaderboard, formatTime } from '@/lib/leaderboardStorage';
import { useGameState } from '@/hooks/useGameState';

interface LeaderboardProps {
  onBack: () => void;
}

const MEDAL_ICONS = {
  1: '🥇',
  2: '🥈',
  3: '🥉',
};

export const Leaderboard = ({ onBack }: LeaderboardProps) => {
  const { gameState } = useGameState();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [filter, setFilter] = useState<LeaderboardFilter>('global');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('alltime');

  useEffect(() => {
    const loadLeaderboard = () => {
      const allEntries = getLeaderboardEntries();
      const filtered = getFilteredLeaderboard(allEntries, filter, timeFilter, gameState.playerName);
      setEntries(filtered);
    };

    loadLeaderboard();
    // Refresh every 5 seconds
    const interval = setInterval(loadLeaderboard, 5000);
    return () => clearInterval(interval);
  }, [filter, timeFilter, gameState.playerName]);

  const getRank = (index: number): number => index + 1;
  const getMedalIcon = (rank: number): string => MEDAL_ICONS[rank as keyof typeof MEDAL_ICONS] || '';

  const getDifficultyColor = (difficulty: 'easy' | 'medium' | 'hard'): string => {
    return difficulty === 'easy' ? 'text-green-400' :
           difficulty === 'medium' ? 'text-yellow-400' : 'text-red-400';
  };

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

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button onClick={onBack} variant="outline" className="border-accent/30">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-4xl font-bold text-foreground animate-float flex items-center gap-3">
            <Trophy className="w-8 h-8" />
            Leaderboards
          </h1>
        </div>

        {/* Filters */}
        <Card className="p-6 bg-card/90 backdrop-blur border-2 border-accent/30 mb-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-accent" />
              <h2 className="text-xl font-bold">Filters</h2>
            </div>
            
            {/* Leaderboard Type Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Leaderboard Type</label>
              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={() => setFilter('global')}
                  variant={filter === 'global' ? 'default' : 'outline'}
                  className={`h-14 ${
                    filter === 'global' 
                      ? 'bg-gradient-primary shadow-glow' 
                      : 'border-accent/30 hover:bg-accent/10'
                  }`}
                >
                  <Globe className="w-5 h-5 mr-2" />
                  Global
                </Button>
                <Button
                  onClick={() => setFilter('friends')}
                  variant={filter === 'friends' ? 'default' : 'outline'}
                  className={`h-14 ${
                    filter === 'friends' 
                      ? 'bg-gradient-primary shadow-glow' 
                      : 'border-accent/30 hover:bg-accent/10'
                  }`}
                >
                  <Users className="w-5 h-5 mr-2" />
                  Friends
                </Button>
              </div>
            </div>

            {/* Time Filter */}
            <div>
              <label className="block text-sm font-medium mb-2">Time Period</label>
              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={() => setTimeFilter('week')}
                  variant={timeFilter === 'week' ? 'default' : 'outline'}
                  className={`h-14 ${
                    timeFilter === 'week' 
                      ? 'bg-gradient-primary shadow-glow' 
                      : 'border-accent/30 hover:bg-accent/10'
                  }`}
                >
                  <Clock className="w-5 h-5 mr-2" />
                  This Week
                </Button>
                <Button
                  onClick={() => setTimeFilter('alltime')}
                  variant={timeFilter === 'alltime' ? 'default' : 'outline'}
                  className={`h-14 ${
                    timeFilter === 'alltime' 
                      ? 'bg-gradient-primary shadow-glow' 
                      : 'border-accent/30 hover:bg-accent/10'
                  }`}
                >
                  <Trophy className="w-5 h-5 mr-2" />
                  All-Time
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Leaderboard Entries */}
        <Card className="p-6 bg-card/90 backdrop-blur border-2 border-accent/30">
          {entries.length === 0 ? (
            <div className="text-center py-12">
              <Trophy className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-xl text-muted-foreground mb-2">No entries yet</p>
              <p className="text-sm text-muted-foreground">
                Complete Story Mode levels to appear on the leaderboard!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Header */}
              <div className="grid grid-cols-12 gap-4 p-4 bg-background/50 rounded-lg font-semibold text-sm">
                <div className="col-span-1 text-center">Rank</div>
                <div className="col-span-2">Player</div>
                <div className="col-span-2 text-center">Gems</div>
                <div className="col-span-2 text-center">Level</div>
                <div className="col-span-2 text-center">Difficulty</div>
                <div className="col-span-3 text-center">Fastest Time</div>
              </div>

              {/* Entries */}
              {entries.slice(0, 50).map((entry, index) => {
                const rank = getRank(index);
                const isTopThree = rank <= 3;
                const isCurrentPlayer = entry.playerName === gameState.playerName;

                return (
                  <div
                    key={entry.id}
                    className={`grid grid-cols-12 gap-4 p-4 rounded-lg transition-all ${
                      isTopThree
                        ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-400/50 shadow-glow'
                        : isCurrentPlayer
                        ? 'bg-accent/20 border border-accent/50'
                        : 'bg-background/30 border border-accent/20'
                    }`}
                  >
                    {/* Rank */}
                    <div className="col-span-1 text-center flex items-center justify-center">
                      {isTopThree ? (
                        <span className="text-3xl">{getMedalIcon(rank)}</span>
                      ) : (
                        <span className="text-lg font-bold text-foreground">#{rank}</span>
                      )}
                    </div>

                    {/* Player */}
                    <div className="col-span-2 flex items-center gap-2">
                      <img
                        src={`/${entry.avatar}-character.png`}
                        alt={entry.avatar}
                        className="w-8 h-8 rounded-full border-2 border-accent/30"
                        onError={(e) => {
                          // Fallback if image doesn't exist
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <span className={`font-semibold ${isCurrentPlayer ? 'text-accent' : 'text-foreground'}`}>
                        {entry.playerName}
                        {isCurrentPlayer && ' (You)'}
                      </span>
                    </div>

                    {/* Gems */}
                    <div className="col-span-2 text-center flex items-center justify-center gap-1">
                      <img src="/gem.png" alt="Gem" className="w-5 h-5 object-contain" />
                      <span className="font-bold text-gem">{entry.totalGems}</span>
                    </div>

                    {/* Level */}
                    <div className="col-span-2 text-center flex items-center justify-center">
                      <span className="font-semibold text-foreground">Level {entry.levelCompleted}</span>
                    </div>

                    {/* Difficulty */}
                    <div className={`col-span-2 text-center flex items-center justify-center`}>
                      <span className={`font-semibold capitalize ${getDifficultyColor(entry.highestDifficulty)}`}>
                        {entry.highestDifficulty}
                      </span>
                    </div>

                    {/* Fastest Time */}
                    <div className="col-span-3 text-center flex items-center justify-center gap-1">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="font-mono text-sm">{formatTime(entry.fastestTime)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Floating particles for top 3 */}
        {entries.length > 0 && entries.slice(0, 3).length > 0 && (
          <div className="fixed inset-0 pointer-events-none z-0">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={`particle-${i}`}
                className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-ping opacity-50"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${i * 0.2}s`,
                  animationDuration: `${2 + Math.random()}s`,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

