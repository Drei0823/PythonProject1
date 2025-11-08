import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Moon, Sun, Palette, Music, VolumeX } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAudioManager } from '@/hooks/useAudioManager';

interface SettingsProps {
  onBack: () => void;
  musicEnabled: boolean;
  musicVolume: number;
  onToggleMusic: (enabled: boolean) => void;
  onVolumeChange: (volume: number) => void;
}

export const Settings = ({ onBack, musicEnabled, musicVolume, onToggleMusic, onVolumeChange }: SettingsProps) => {
  const { theme, toggleTheme } = useTheme();
  const { setMusicEnabled, setMusicVolume } = useAudioManager();
  const [localVolume, setLocalVolume] = useState(musicVolume);

  useEffect(() => {
    setLocalVolume(musicVolume);
  }, [musicVolume]);

  const handleVolumeChange = (newVolume: number) => {
    setLocalVolume(newVolume);
    setMusicVolume(newVolume);
    onVolumeChange(newVolume);
  };

  const handleToggleMusic = (enabled: boolean) => {
    setMusicEnabled(enabled);
    onToggleMusic(enabled);
  };

  return (
    <div className="min-h-screen p-4 relative overflow-hidden animate-fade-in">
      {/* Background Image */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: 'url(/home-background.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="absolute inset-0 bg-black/30 dark:bg-black/40" />
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={onBack}
            className="rounded-full border-accent/30 hover:bg-accent/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-4xl font-bold text-foreground flex items-center gap-3">
            <Palette className="w-8 h-8 text-accent" />
            Settings
          </h1>
        </div>

        {/* Settings Content */}
        <Card className="p-8 bg-card/90 backdrop-blur border-2 border-accent/30 shadow-lg">
          <div className="space-y-8">
            {/* Theme Toggle Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {theme === 'dark' ? (
                    <Moon className="w-6 h-6 text-accent" />
                  ) : (
                    <Sun className="w-6 h-6 text-accent" />
                  )}
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">Theme</h2>
                    <p className="text-sm text-muted-foreground">
                      Switch between Dark and Light mode
                    </p>
                  </div>
                </div>
                
                {/* Toggle Switch */}
                <button
                  onClick={toggleTheme}
                  className="relative inline-flex items-center h-12 w-24 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background"
                  style={{
                    backgroundColor: theme === 'dark' ? 'hsl(260 30% 20%)' : 'hsl(180 80% 50%)',
                  }}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                  role="switch"
                  aria-checked={theme === 'light'}
                >
                  {/* Toggle Circle */}
                  <motion.div
                    className="absolute top-1 left-1 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center"
                    animate={{
                      x: theme === 'light' ? 48 : 0,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 500,
                      damping: 30,
                    }}
                  >
                    {theme === 'dark' ? (
                      <Moon className="w-5 h-5 text-gray-700" />
                    ) : (
                      <Sun className="w-5 h-5 text-yellow-500" />
                    )}
                  </motion.div>
                </button>
              </div>

              {/* Theme Description */}
              <div className="mt-4 p-4 rounded-lg bg-secondary/50 border border-accent/20">
                <p className="text-sm text-muted-foreground">
                  {theme === 'dark' ? (
                    <>
                      <span className="font-semibold text-foreground">Dark Mode</span> is active. 
                      Dark backgrounds with light text reduce eye strain in low-light environments and provide a mystical dungeon atmosphere.
                    </>
                  ) : (
                    <>
                      <span className="font-semibold text-foreground">Light Mode</span> is active. 
                      Light backgrounds with dark text improve readability in bright environments and reduce glare.
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Music Toggle Section */}
            <div className="pt-6 border-t border-border space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {musicEnabled ? (
                    <Music className="w-6 h-6 text-accent" />
                  ) : (
                    <VolumeX className="w-6 h-6 text-accent" />
                  )}
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">Background Music</h2>
                    <p className="text-sm text-muted-foreground">
                      Play or mute background music throughout the game
                    </p>
                  </div>
                </div>
                
                {/* Toggle Switch */}
                <button
                  onClick={() => handleToggleMusic(!musicEnabled)}
                  className="relative inline-flex items-center h-12 w-24 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background"
                  style={{
                    backgroundColor: musicEnabled ? 'hsl(260 30% 20%)' : 'hsl(180 80% 50%)',
                  }}
                  aria-label={`Turn music ${musicEnabled ? 'off' : 'on'}`}
                  role="switch"
                  aria-checked={musicEnabled}
                >
                  {/* Toggle Circle */}
                  <motion.div
                    className="absolute top-1 left-1 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center"
                    animate={{
                      x: musicEnabled ? 48 : 0,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 500,
                      damping: 30,
                    }}
                  >
                    {musicEnabled ? (
                      <Music className="w-5 h-5 text-gray-700" />
                    ) : (
                      <VolumeX className="w-5 h-5 text-gray-700" />
                    )}
                  </motion.div>
                </button>
              </div>

              {/* Volume Slider */}
              {musicEnabled && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Volume</span>
                    <span className="text-sm font-semibold text-foreground">
                      {Math.round(localVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={localVolume}
                    onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                    className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
                    style={{
                      background: `linear-gradient(to right, hsl(var(--accent)) 0%, hsl(var(--accent)) ${localVolume * 100}%, hsl(var(--secondary)) ${localVolume * 100}%, hsl(var(--secondary)) 100%)`,
                    }}
                  />
                </div>
              )}

              {/* Music Description */}
              <div className="mt-4 p-4 rounded-lg bg-secondary/50 border border-accent/20">
                <p className="text-sm text-muted-foreground">
                  {musicEnabled ? (
                    <>
                      <span className="font-semibold text-foreground">Music is enabled</span>. 
                      Background music will play automatically on each screen and loop continuously. Different tracks play for Home, Dungeon, Forest, and Village screens.
                    </>
                  ) : (
                    <>
                      <span className="font-semibold text-foreground">Music is disabled</span>. 
                      No background music will play.
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Footer Note */}
        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            Your theme and music preferences are saved automatically
          </p>
        </div>
      </div>
    </div>
  );
};

