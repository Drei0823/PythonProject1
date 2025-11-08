import { GemCounter } from '@/components/ui/GemCounter';
import { LevelPortal } from '@/components/LevelPortal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Settings, ShoppingBag, BookOpen, Trophy, Gem } from 'lucide-react';
import { Flame, Trees, Castle } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { useAudioManager } from '@/hooks/useAudioManager';

interface HomeHubProps {
  gems: number;
  unlockedLevels: number[];
  onUnlockLevel: (levelId: number, cost: number) => boolean;
  onEnterLevel: (levelId: number) => void;
  onOpenShop: () => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onOpenPractice: () => void;
  onOpenLeaderboard: () => void;
  onOpenHarvest: () => void;
}

const levels = [
  {
    id: 1,
    name: 'Equation Dungeon',
    description: 'Escape by solving the roots of reason',
    icon: Flame,
    unlockCost: 0,
    gradientClass: 'from-purple-600 to-blue-600',
  },
  {
    id: 2,
    name: 'Algebraic Forest',
    description: 'Untangle the vines of fractions and forms',
    icon: Trees,
    unlockCost: 50,
    gradientClass: 'from-green-600 to-teal-600',
  },
  {
    id: 3,
    name: 'Village of Values',
    description: 'Find the missing roots to restore harmony',
    icon: Castle,
    unlockCost: 100,
    gradientClass: 'from-yellow-600 to-orange-600',
  },
];

export const HomeHub = ({
  gems,
  unlockedLevels,
  onUnlockLevel,
  onEnterLevel,
  onOpenShop,
  onOpenProfile,
  onOpenSettings,
  onOpenPractice,
  onOpenLeaderboard,
  onOpenHarvest,
}: HomeHubProps) => {
  const { playTrack, stopMusic } = useAudioManager();

  // Play home music when component mounts
  useEffect(() => {
    playTrack('home');
    return () => {
      // Don't stop music here - let the next screen handle it
    };
  }, [playTrack]);

  const handleUnlock = (levelId: number, cost: number) => {
    const success = onUnlockLevel(levelId, cost);
    if (success) {
      toast.success(`Level ${levelId} unlocked!`);
    } else {
      toast.error(`Not enough gems! Need ${cost} gems.`);
    }
  };

  return (
    <div className="min-h-screen p-2 sm:p-3 md:p-4 relative overflow-hidden animate-fade-in">
      {/* Home Background Image */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: 'url(/home-background.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-black/30 dark:bg-black/40" />
      </div>
      
      <div className="max-w-6xl mx-auto relative z-10 px-2 sm:px-3 md:px-4">
        {/* Top Right Actions */}
        <div className="flex justify-end items-center mb-2 sm:mb-3 md:mb-4">
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
            <GemCounter gems={gems} />
            <Button
              size="icon"
              variant="outline"
              onClick={onOpenSettings}
              className="rounded-full border-accent/30 w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11"
            >
              <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>
        </div>

        {/* Enhanced Header with Logo and Title */}
        <div className="text-center mb-4 sm:mb-6 md:mb-8 relative">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 md:gap-4 lg:gap-6 mb-2 sm:mb-3 md:mb-4">
            {/* Logo */}
            <motion.div
              className="relative w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 xl:w-32 xl:h-32 flex-shrink-0"
              initial={{ opacity: 0, scale: 0.5, rotate: -180 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ 
                duration: 0.8, 
                type: "spring",
                stiffness: 200,
                damping: 15
              }}
            >
              <img
                src="/gems-logo.png"
                alt="GEMS Logo"
                className="w-full h-full object-contain drop-shadow-[0_0_20px_rgba(180,80%,50%,0.6)] animate-float"
                loading="eager"
              />
            </motion.div>
            {/* Title */}
            <motion.h1
              className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl 2xl:text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 dark:from-purple-300 dark:via-pink-300 dark:to-cyan-300 animate-float"
              style={{
                textShadow: '0 0 40px hsl(var(--accent) / 0.6), 0 0 80px hsl(var(--accent) / 0.4), 0 0 120px hsl(var(--accent) / 0.2)',
                filter: 'drop-shadow(0 0 20px hsl(var(--accent) / 0.5))',
                WebkitTextStroke: '1px transparent',
              }}
              initial={{ opacity: 0, y: -50, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ 
                duration: 0.8, 
                delay: 0.2,
                type: "spring",
                stiffness: 100,
                damping: 15
              }}
            >
              GEMS
            </motion.h1>
          </div>
          
          {/* Subtitle/Decoration */}
          <motion.div
            className="flex items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm md:text-base text-muted-foreground/80 px-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <span className="text-accent">✨</span>
            <span className="font-medium">a Mathematical Puzzle Adventure</span>
            <span className="text-accent">✨</span>
          </motion.div>
          
          {/* Particle Effects */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={`particle-${i}`}
                className="absolute w-2 h-2 rounded-full bg-accent/40 animate-float"
                style={{
                  left: `${20 + (i * 7)}%`,
                  top: `${30 + (i % 3) * 20}%`,
                  animationDelay: `${i * 0.3}s`,
                  animationDuration: `${3 + (i % 3)}s`,
                }}
              />
            ))}
          </div>
        </div>

        {/* Story Text */}
        <div className="text-center mb-4 sm:mb-6 md:mb-8 lg:mb-12 space-y-2 sm:space-y-3 md:space-y-4 animate-fade-in px-2">
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            The GEMS of Logic have shattered across three mystical realms. Solve puzzles to restore balance and unlock the secrets of rational thinking.
          </p>
        </div>

        {/* Level Portals */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5 lg:gap-6 mb-4 sm:mb-6 md:mb-8">
          {levels.map((level) => (
            <LevelPortal
              key={level.id}
              {...level}
              isUnlocked={unlockedLevels.includes(level.id)}
              onUnlock={() => handleUnlock(level.id, level.unlockCost)}
              onEnter={() => onEnterLevel(level.id)}
            />
          ))}
        </div>

        {/* Mode Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 md:gap-5 lg:gap-6 mb-4 sm:mb-6 md:mb-8">
          <Button
            onClick={onOpenPractice}
            className="bg-gradient-primary hover:shadow-glow text-base sm:text-lg md:text-xl py-3 sm:py-4 md:py-5 font-bold h-auto"
            size="lg"
          >
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 mr-2 sm:mr-3" />
            Practice Mode
          </Button>
          <Button
            onClick={onOpenLeaderboard}
            className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:shadow-glow text-base sm:text-lg md:text-xl py-3 sm:py-4 md:py-5 font-bold h-auto"
            size="lg"
          >
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6 mr-2 sm:mr-3" />
            Dashboard
          </Button>
        </div>

        {/* Harvest Gems Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 sm:mb-5 md:mb-6"
        >
          <Card className={`p-3 sm:p-4 bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border-2 border-yellow-500/50 backdrop-blur ${gems === 0 || gems < 10 ? '' : 'opacity-75'}`}>
            <div className="text-center space-y-2 sm:space-y-3">
              {gems === 0 && (
                <p className="text-sm sm:text-base text-foreground font-semibold px-2">
                  Out of gems? Visit the Gem Harvest Area to collect more! ✨
                </p>
              )}
              <Button
                onClick={onOpenHarvest}
                className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:shadow-glow text-sm sm:text-base md:text-lg py-3 sm:py-4 md:py-5 lg:py-6 h-auto w-full"
                size="lg"
              >
                <Gem className="w-5 h-5 sm:w-6 sm:h-6 mr-2" />
                Harvest Gems
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* Bottom Navigation */}
        <div className="flex justify-center gap-2 sm:gap-3 md:gap-4 flex-wrap pb-4 sm:pb-6">
          <Button
            onClick={onOpenShop}
            className="bg-secondary hover:bg-secondary/80 text-sm sm:text-base py-2 sm:py-2.5 px-4 sm:px-6 min-h-[44px]"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
            Shop
          </Button>
        </div>
      </div>
    </div>
  );
};
