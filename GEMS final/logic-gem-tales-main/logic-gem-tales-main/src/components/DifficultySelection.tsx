import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LucideIcon } from 'lucide-react';

export type LevelTheme = 'dungeon' | 'forest' | 'village';

interface DifficultySelectionProps {
  onSelect: (difficulty: 'easy' | 'medium' | 'hard') => void;
  theme: LevelTheme;
  title: string;
  description: string;
  icon: LucideIcon;
  timeLimits: {
    easy: string;
    medium: string;
    hard: string;
  };
  descriptions: {
    easy: string;
    medium: string;
    hard: string;
  };
}

export const DifficultySelection = ({
  onSelect,
  theme,
  title,
  description,
  icon: Icon,
  timeLimits,
  descriptions,
}: DifficultySelectionProps) => {
  const difficulties = [
    {
      level: 'easy' as const,
      name: 'Easy',
      description: descriptions.easy,
      timeLimit: timeLimits.easy,
      gradient: 'from-green-500 to-emerald-500',
      icon: '🌱',
    },
    {
      level: 'medium' as const,
      name: 'Medium',
      description: descriptions.medium,
      timeLimit: timeLimits.medium,
      gradient: 'from-yellow-500 to-orange-500',
      icon: '⚡',
    },
    {
      level: 'hard' as const,
      name: 'Hard',
      description: descriptions.hard,
      timeLimit: timeLimits.hard,
      gradient: 'from-red-500 to-pink-500',
      icon: '🔥',
    },
  ];

  // Theme-specific background images and effects
  const backgroundImage = {
    dungeon: '/dungeon-background.jpg',
    forest: '/forest-background.jpg',
    village: '/village-background.jpg',
  };

  const themeParticles = {
    dungeon: ['🔥', '✨'],
    forest: ['🍃', '✨'],
    village: ['✨', '💎'],
  };

  return (
    <div className="min-h-screen p-4 flex items-center justify-center relative overflow-hidden animate-fade-in">
      {/* Background Image */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: `url(${backgroundImage[theme]})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-white/20 dark:bg-black/40" />
      </div>

      {/* Floating particles effect */}
      <div className="absolute inset-0 pointer-events-none z-5">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={`particle-${i}`}
            className="absolute text-2xl opacity-30 animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.2}s`,
              animationDuration: `${3 + Math.random() * 2}s`,
            }}
          >
            {themeParticles[theme][i % 2]}
          </div>
        ))}
      </div>

      {/* Centered Content */}
      <div className="max-w-5xl w-full relative z-10 animate-slide-up">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Icon className="w-10 h-10 text-accent animate-pulse" />
            <h1 className="text-5xl font-bold text-foreground drop-shadow-lg">
              {title}
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {description}
          </p>
        </div>

        {/* Difficulty Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {difficulties.map((difficulty, index) => (
            <Card
              key={difficulty.level}
              className={`relative overflow-hidden border-2 cursor-pointer transition-all duration-300 hover:scale-110 hover:shadow-2xl bg-card/90 backdrop-blur animate-fade-in group ${
                theme === 'dungeon' ? 'border-stone-600/50 hover:border-stone-400' :
                theme === 'forest' ? 'border-green-600/50 hover:border-green-400' :
                'border-yellow-600/50 hover:border-yellow-400'
              }`}
              onClick={() => onSelect(difficulty.level)}
              style={{
                animationDelay: `${index * 0.1}s`,
              }}
            >
              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${difficulty.gradient} opacity-20 group-hover:opacity-30 transition-opacity`} />
              
              {/* Glow effect on hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${difficulty.gradient} opacity-0 group-hover:opacity-20 blur-xl transition-opacity`} />

              {/* Content */}
              <div className="relative p-6 space-y-4">
                {/* Icon */}
                <div className="text-4xl mb-2 text-center">{difficulty.icon}</div>
                
                {/* Title */}
                <h3 className="text-3xl font-bold text-foreground text-center">
                  {difficulty.name}
                </h3>
                
                {/* Description */}
                <p className="text-muted-foreground text-center min-h-[3rem]">
                  {difficulty.description}
                </p>
                
                {/* Time Limit */}
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground/80">
                  <span className="text-lg">⏱️</span>
                  <span>{difficulty.timeLimit}</span>
                </div>
                
                {/* Select Button */}
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(difficulty.level);
                  }}
                  className={`w-full bg-gradient-to-r ${difficulty.gradient} text-white hover:shadow-glow text-lg py-6 font-bold transition-all duration-300 hover:scale-105`}
                  size="lg"
                >
                  Select {difficulty.name}
                </Button>
              </div>

              {/* Corner decoration */}
              <div className={`absolute top-2 right-2 w-8 h-8 border-2 ${
                theme === 'dungeon' ? 'border-stone-400' :
                theme === 'forest' ? 'border-green-400' :
                'border-yellow-400'
              } opacity-30 group-hover:opacity-60 transition-opacity`} />
              <div className={`absolute bottom-2 left-2 w-8 h-8 border-2 ${
                theme === 'dungeon' ? 'border-stone-400' :
                theme === 'forest' ? 'border-green-400' :
                'border-yellow-400'
              } opacity-30 group-hover:opacity-60 transition-opacity`} />
            </Card>
          ))}
        </div>

        {/* Subtle instruction */}
        <p className="text-center text-sm text-muted-foreground/70 animate-pulse">
          Choose your challenge level to begin
        </p>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
        }
      `}</style>
    </div>
  );
};
