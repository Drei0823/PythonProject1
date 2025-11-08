import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AvatarType } from '@/types/game';
import { Sparkles, Shield } from 'lucide-react';

interface CharacterSelectionProps {
  onSelect: (avatar: AvatarType) => void;
}

export const CharacterSelection = ({ onSelect }: CharacterSelectionProps) => {
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarType | null>(null);

  const avatars = [
    {
      type: 'male' as AvatarType,
      name: 'Rational Explorer',
      description: 'Brave & Curious',
      icon: Shield,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      type: 'female' as AvatarType,
      name: 'Analytical Sage',
      description: 'Calm & Strategic',
      icon: Sparkles,
      color: 'from-purple-500 to-pink-500',
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/character-select-background.jpg)' }}
      />
      {/* Dark overlay for better text readability */}
      <div className="absolute inset-0 bg-black/50" />
      
      <div className="max-w-4xl w-full relative z-10">
        <div className="text-center mb-12 space-y-4">
          <h1 className="text-5xl font-bold text-foreground animate-float">Choose Your Path</h1>
          <p className="text-muted-foreground text-lg">Select your avatar to begin your journey through the world of GEMS</p>
          <div className="flex justify-center gap-2 text-sm text-accent animate-glow">
            <span>x² + 5x = 14</span>
            <span>•</span>
            <span>(x + 3) / 2 = 7</span>
            <span>•</span>
            <span>2x² - 8 = 0</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {avatars.map((avatar) => (
            <Card
              key={avatar.type}
              className={`relative overflow-hidden cursor-pointer transition-all duration-300 border-2 ${
                selectedAvatar === avatar.type
                  ? 'border-accent shadow-glow scale-105'
                  : 'border-muted hover:border-accent/50 hover:scale-102'
              }`}
              onClick={() => setSelectedAvatar(avatar.type)}
            >
              <div className="p-8 flex flex-col items-center space-y-6">
                <div className={`w-48 h-64 flex items-center justify-center animate-float`}>
                  {avatar.type === 'male' ? (
                    <img 
                      src="/male-character.png" 
                      alt="Male Character" 
                      className="w-full h-full object-contain drop-shadow-lg"
                    />
                  ) : (
                    <img 
                      src="/female-character.png" 
                      alt="Female Character" 
                      className="w-full h-full object-contain drop-shadow-lg"
                    />
                  )}
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-2xl font-bold text-foreground">{avatar.name}</h3>
                  <p className="text-muted-foreground">{avatar.description}</p>
                </div>
                {selectedAvatar === avatar.type && (
                  <div className="absolute top-4 right-4">
                    <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center">
                      <span className="text-accent-foreground text-sm">✓</span>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>

        <div className="flex justify-center">
          <Button
            size="lg"
            onClick={() => selectedAvatar && onSelect(selectedAvatar)}
            disabled={!selectedAvatar}
            className="bg-gradient-primary hover:shadow-glow transition-all duration-300 disabled:opacity-50"
          >
            Begin Your Journey
          </Button>
        </div>
      </div>
    </div>
  );
};
