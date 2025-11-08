import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Sparkles, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  canHarvest,
  getTimeUntilNextHarvest,
  formatTimeRemaining,
  getCurrentSessionGems,
  startHarvestSession,
  addGemToSession,
  endHarvestSession,
  MAX_GEMS_PER_SESSION_EXPORT,
} from '@/lib/harvestStorage';

interface GemHarvestProps {
  onBack: () => void;
  onCollectGems: (amount: number) => void;
  gems: number;
}

interface GemPosition {
  id: string;
  x: number;
  y: number;
  collected: boolean;
}

interface FloatingSparkle {
  id: string;
  x: number;
  y: number;
}

const MAX_GEMS = MAX_GEMS_PER_SESSION_EXPORT;
const GEMS_TO_SPAWN = 10;

export const GemHarvest = ({ onBack, onCollectGems, gems }: GemHarvestProps) => {
  const [gemsOnScreen, setGemsOnScreen] = useState<GemPosition[]>([]);
  const [collectedCount, setCollectedCount] = useState(0);
  const [sessionGems, setSessionGems] = useState(0);
  const [isCooldown, setIsCooldown] = useState(false);
  const [cooldownTime, setCooldownTime] = useState(0);
  const [sparkles, setSparkles] = useState<FloatingSparkle[]>([]);
  const [showCompletionAnimation, setShowCompletionAnimation] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Update session status and cooldown
  useEffect(() => {
    const updateStatus = () => {
      const currentGems = getCurrentSessionGems();
      setSessionGems(currentGems);
      const canHarvestNow = canHarvest();
      setIsCooldown(!canHarvestNow);
      setCooldownTime(getTimeUntilNextHarvest());
    };

    updateStatus();
    const interval = setInterval(updateStatus, 1000);
    
    // Start session if needed and spawn gems
    if (canHarvest() && getCurrentSessionGems() === 0 && gemsOnScreen.length === 0) {
      startHarvestSession();
      // Spawn 5 gems
      const newGems: GemPosition[] = [];
      for (let i = 0; i < GEMS_TO_SPAWN; i++) {
        newGems.push({
          id: `gem-${i}`,
          x: Math.random() * 70 + 15, // 15-85% of width
          y: Math.random() * 50 + 25, // 25-75% of height
          collected: false,
        });
      }
      setGemsOnScreen(newGems);
      setCollectedCount(0);
    }
    
    return () => clearInterval(interval);
  }, [gemsOnScreen.length]);

  // Check if all gems collected
  useEffect(() => {
    if (gemsOnScreen.length > 0 && gemsOnScreen.every(g => g.collected) && collectedCount === GEMS_TO_SPAWN) {
      setShowCompletionAnimation(true);
      endHarvestSession();
      toast.success('You\'ve harvested all available gems! Come back after the cooldown.', {
        duration: 5000,
      });
      
      // Clear gems after animation
      setTimeout(() => {
        setGemsOnScreen([]);
        setShowCompletionAnimation(false);
      }, 3000);
    }
  }, [gemsOnScreen, collectedCount]);

  const handleGemTap = (gemId: string, x: number, y: number) => {
    if (isCooldown || sessionGems >= MAX_GEMS) {
      toast.info('Recharging... Come back later.');
      return;
    }

    const gem = gemsOnScreen.find(g => g.id === gemId && !g.collected);
    if (!gem) return;

    // Add gem to session
    const result = addGemToSession(1);
    if (!result.success || result.reachedLimit) {
      toast.info('You\'ve harvested all available gems! Come back after the cooldown.');
      if (result.reachedLimit) {
        endHarvestSession();
      }
      return;
    }

    setSessionGems(result.newTotal);
    setGemsOnScreen(prev => prev.map(g =>
      g.id === gemId ? { ...g, collected: true } : g
    ));
    setCollectedCount(prev => prev + 1);

    // Create sparkle burst
    const newSparkles: FloatingSparkle[] = [];
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20;
      newSparkles.push({
        id: `sparkle-${Date.now()}-${i}`,
        x: (x / (containerRef.current?.clientWidth || 1)) * 100 + Math.cos(angle) * 5,
        y: (y / (containerRef.current?.clientHeight || 1)) * 100 + Math.sin(angle) * 5,
      });
    }
    setSparkles(prev => [...prev, ...newSparkles]);

    // Remove sparkles after animation
    setTimeout(() => {
      setSparkles(prev => prev.filter(s => !newSparkles.find(ns => ns.id === s.id)));
    }, 2000);

    // Award gem
    onCollectGems(1);
    toast.success('+1 Gem 💎', { duration: 1500 });

    // Check if limit reached
    if (result.reachedLimit) {
      setTimeout(() => {
        toast.success('You\'ve harvested all available gems! Come back after the cooldown.', {
          duration: 5000,
        });
        endHarvestSession();
      }, 500);
    }
  };

  const cooldownProgress = cooldownTime > 0
    ? Math.max(0, Math.min(100, (1 - (cooldownTime / (30 * 60 * 1000))) * 100))
    : 100;

  return (
    <div className="min-h-screen p-4 relative overflow-hidden animate-fade-in">
      {/* Dungeon Mine Background */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: 'url(/dungeon-background.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className={`absolute inset-0 transition-all duration-1000 ${
          isCooldown ? 'bg-black/70' : 'bg-black/50'
        }`} />
        {/* Ambient glow effect */}
        <div className={`absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-cyan-900/20 transition-opacity duration-1000 ${
          isCooldown ? 'opacity-30' : 'opacity-100'
        }`} />
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="outline"
            size="icon"
            onClick={onBack}
            className="rounded-full border-accent/30 hover:bg-accent/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2 bg-secondary/50 backdrop-blur px-4 py-2 rounded-full border border-accent/30">
            <img 
              src="/gem.png" 
              alt="Gem" 
              className="w-5 h-5 object-contain animate-glow"
            />
            <span className="text-lg font-bold text-gem-glow">{gems}</span>
            {!isCooldown && (
              <span className="text-sm text-muted-foreground ml-2">
                ({sessionGems}/{MAX_GEMS})
              </span>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-foreground mb-4 flex items-center justify-center gap-3">
            <Sparkles className="w-8 h-8 text-accent" />
            Gem Harvesting Room
          </h1>
          
          {/* Gems Collected Counter */}
          {!isCooldown && gemsOnScreen.length > 0 && (
            <div className="flex items-center justify-center gap-2 text-accent mb-4">
              <span className="font-semibold text-xl">
                Gems Collected: {collectedCount} / {GEMS_TO_SPAWN}
              </span>
            </div>
          )}

          {/* Cooldown Status */}
          {isCooldown && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-3 mb-4"
            >
              <div className="flex items-center gap-2 text-yellow-400 animate-pulse">
                <Clock className="w-6 h-6" />
                <span className="font-semibold text-lg">
                  Recharging... Come back later.
                </span>
              </div>
              <div className="text-2xl font-mono font-bold text-accent">
                {formatTimeRemaining(cooldownTime)}
              </div>
              {/* Progress Bar */}
              <div className="w-full max-w-md h-2 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-500 to-cyan-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${cooldownProgress}%` }}
                  transition={{ duration: 1 }}
                />
              </div>
            </motion.div>
          )}

          {/* Completion Message */}
          {showCompletionAnimation && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-yellow-400 font-semibold text-lg mb-4"
            >
              You've harvested all available gems! Come back after the cooldown.
            </motion.div>
          )}
        </div>

        {/* Gem Harvesting Area */}
        <Card
          className="p-6 bg-card/90 backdrop-blur border-2 border-accent/30 min-h-[500px] relative overflow-hidden"
          ref={containerRef}
        >
          <div className="relative w-full h-[450px]">
            {/* Gems */}
            <AnimatePresence>
              {gemsOnScreen.map((gem) => {
                const isActive = !gem.collected && !isCooldown;
                
                return (
                  <motion.div
                    key={gem.id}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{
                      opacity: gem.collected ? 0 : (isActive ? 1 : 0.3),
                      scale: gem.collected ? 0 : (isActive ? [1, 1.2, 1] : 0.8),
                    }}
                    exit={{ opacity: 0, scale: 0 }}
                    transition={{
                      opacity: { duration: 0.3 },
                      scale: {
                        duration: isActive ? 2 : 0.3,
                        repeat: isActive ? Infinity : 0,
                        repeatType: "reverse" as const,
                      },
                    }}
                    className={`absolute ${isActive ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                    style={{
                      left: `${gem.x}%`,
                      top: `${gem.y}%`,
                      transform: 'translate(-50%, -50%)',
                      filter: isActive ? 'drop-shadow(0 0 20px rgba(255, 215, 0, 0.8))' : 'brightness(0.3)',
                    }}
                    onClick={(e) => {
                      if (isActive) {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const containerRect = containerRef.current?.getBoundingClientRect();
                        if (containerRect) {
                          handleGemTap(
                            gem.id,
                            rect.left + rect.width / 2 - containerRect.left,
                            rect.top + rect.height / 2 - containerRect.top
                          );
                        }
                      }
                    }}
                  >
                    <motion.img
                      src="/gem.png"
                      alt="Gem"
                      className={`w-16 h-16 md:w-20 md:h-20 object-contain ${isActive ? 'animate-glow' : ''}`}
                      animate={
                        isActive
                          ? {
                              rotate: [0, 5, -5, 0],
                            }
                          : {}
                      }
                      transition={{
                        rotate: {
                          duration: 3,
                          repeat: Infinity,
                        },
                      }}
                      whileHover={isActive ? { scale: 1.3 } : {}}
                      whileTap={isActive ? { scale: 0.9 } : {}}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Sparkle Effects */}
            <AnimatePresence>
              {sparkles.map((sparkle) => (
                <motion.div
                  key={sparkle.id}
                  initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                  animate={{
                    opacity: [1, 0.8, 0],
                    scale: [0, 1, 0],
                    x: (Math.random() - 0.5) * 50,
                    y: (Math.random() - 0.5) * 50 - 30,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2, ease: 'easeOut' }}
                  className="absolute pointer-events-none z-20"
                  style={{
                    left: `${sparkle.x}%`,
                    top: `${sparkle.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <div className="w-3 h-3 rounded-full bg-cyan-400" style={{
                    boxShadow: '0 0 10px rgba(100, 200, 255, 0.8)',
                  }} />
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Completion Sparkle Burst */}
            {showCompletionAnimation && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 pointer-events-none z-30"
              >
                {Array.from({ length: 50 }).map((_, i) => {
                  const angle = (Math.PI * 2 * i) / 50;
                  const distance = 30;
                  return (
                    <motion.div
                      key={`burst-${i}`}
                      initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                      animate={{
                        opacity: [1, 0.8, 0],
                        scale: [0, 1, 0],
                        x: Math.cos(angle) * distance,
                        y: Math.sin(angle) * distance,
                      }}
                      transition={{ duration: 2, ease: 'easeOut' }}
                      className="absolute"
                      style={{
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                      }}
                    >
                      <div className="w-2 h-2 rounded-full bg-yellow-400" style={{
                        boxShadow: '0 0 15px rgba(255, 215, 0, 0.8)',
                      }} />
                    </motion.div>
                  );
                })}
              </motion.div>
            )}

            {/* Empty State */}
            {gemsOnScreen.length === 0 && !isCooldown && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Sparkles className="w-16 h-16 mx-auto mb-4 text-accent animate-pulse" />
                  <p className="text-xl font-semibold text-foreground">
                    Gems will appear here when ready!
                  </p>
                </div>
              </div>
            )}

            {/* Cooldown Empty State */}
            {isCooldown && gemsOnScreen.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Clock className="w-16 h-16 mx-auto mb-4 text-yellow-400 animate-pulse" />
                  <p className="text-xl font-semibold text-yellow-400">
                    Recharging... Come back later.
                  </p>
                  <p className="text-muted-foreground mt-2">
                    Cooldown: {formatTimeRemaining(cooldownTime)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Instructions */}
        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            {isCooldown
              ? 'The cave is recharging. New gems will appear when the cooldown ends!'
              : gemsOnScreen.length === 0
              ? 'Gems will spawn when the cooldown ends.'
              : 'Tap the glowing gems to collect them. Each gem gives 1 gem.'}
          </p>
        </div>
      </div>
    </div>
  );
};
