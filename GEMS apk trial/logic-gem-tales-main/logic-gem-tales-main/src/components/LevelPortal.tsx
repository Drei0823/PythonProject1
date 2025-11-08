import { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock } from 'lucide-react';

interface LevelPortalProps {
  id: number;
  name: string;
  description: string;
  icon: LucideIcon;
  isUnlocked: boolean;
  unlockCost: number;
  gradientClass: string;
  onUnlock: () => void;
  onEnter: () => void;
}

export const LevelPortal = ({
  name,
  description,
  icon: Icon,
  isUnlocked,
  unlockCost,
  gradientClass,
  onUnlock,
  onEnter,
}: LevelPortalProps) => {
  return (
    <Card className={`relative overflow-hidden border-2 transition-all duration-500 ${
      isUnlocked 
        ? 'border-accent cursor-pointer hover:scale-105 hover:shadow-portal animate-pulse-glow' 
        : 'border-muted opacity-75'
    }`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${gradientClass} opacity-20`} />
      
      <div className="relative p-4 sm:p-5 md:p-6 lg:p-8 flex flex-col items-center space-y-2 sm:space-y-3 md:space-y-4">
        <div className={`w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br ${gradientClass} flex items-center justify-center ${
          isUnlocked ? 'animate-float shadow-portal' : ''
        }`}>
          {isUnlocked ? (
            <Icon className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-white" />
          ) : (
            <Lock className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-white" />
          )}
        </div>

        <div className="text-center space-y-1 sm:space-y-2 px-2">
          <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground">{name}</h3>
          <p className="text-xs sm:text-sm text-muted-foreground">{description}</p>
        </div>

        {isUnlocked ? (
          <Button
            onClick={onEnter}
            className="bg-gradient-primary hover:shadow-glow transition-all text-xs sm:text-sm md:text-base py-2 sm:py-2.5 px-4 sm:px-6 min-h-[44px] w-full sm:w-auto"
          >
            Enter Portal
          </Button>
        ) : (
          <Button
            onClick={onUnlock}
            variant="outline"
            className="border-accent text-accent hover:bg-accent hover:text-accent-foreground text-xs sm:text-sm md:text-base py-2 sm:py-2.5 px-4 sm:px-6 min-h-[44px] w-full sm:w-auto"
          >
            Unlock ({unlockCost} 💎)
          </Button>
        )}
      </div>
    </Card>
  );
};
