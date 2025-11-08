import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Lightbulb, Clock, CheckCircle2 } from 'lucide-react';
import { generateRationalEquation } from '@/lib/puzzleGenerator';
import { generateRationalFunction } from '@/lib/practiceGenerator';
import { Puzzle } from '@/types/game';
import { CodeLock } from '@/components/CodeLock';
import { DifficultySelection } from '@/components/DifficultySelection';
import { Flame } from 'lucide-react';
import { toast } from 'sonner';
import { GemCounter } from '@/components/ui/GemCounter';
import { validateAnswer } from '@/lib/answerValidator';
import { useAudioManager } from '@/hooks/useAudioManager';
import { useOrientation } from '@/hooks/useOrientation';

interface DungeonLevelProps {
  onBack: () => void;
  onComplete: (gemsEarned: number) => void;
  gems: number;
  onSpendGems: (cost: number) => boolean;
}

const PUZZLES_PER_DIFFICULTY = 5;
const TIME_LIMITS = {
  easy: 15 * 60 * 1000, // 15 minutes in milliseconds
  medium: 12 * 60 * 1000, // 12 minutes
  hard: 10 * 60 * 1000, // 10 minutes
};

const GEMS_AWARDED = {
  easy: 5,
  medium: 10,
  hard: 15,
};

// Helper function to convert answer to single digit (0-9) for code lock
const answerToCodeDigit = (answer: number): number => {
  // Take absolute value and get last digit
  const absValue = Math.abs(answer);
  const lastDigit = Math.floor(absValue) % 10;
  return lastDigit;
};

export const DungeonLevel = ({ onBack, onComplete, gems, onSpendGems }: DungeonLevelProps) => {
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | null>(null);
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [currentPuzzleIndex, setCurrentPuzzleIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [codeDigits, setCodeDigits] = useState<(number | null)[]>(Array(PUZZLES_PER_DIFFICULTY).fill(null));
  const [currentHintIndex, setCurrentHintIndex] = useState(0);
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { playTrack, stopMusic } = useAudioManager();
  const { width, orientation } = useOrientation();

  // Track puzzle types (equation or function)
  const [puzzleTypes, setPuzzleTypes] = useState<('equation' | 'function')[]>([]);
  
  // Play dungeon music when difficulty is selected
  useEffect(() => {
    if (difficulty) {
      playTrack('dungeon');
    }
    return () => {
      if (difficulty) {
        stopMusic();
      }
    };
  }, [difficulty, playTrack, stopMusic]);
  
  // Stop music when level completes
  useEffect(() => {
    if (isComplete) {
      stopMusic();
    }
  }, [isComplete, stopMusic]);
  
  // Stop music on unmount
  useEffect(() => {
    return () => {
      stopMusic();
    };
  }, [stopMusic]);

  // Initialize puzzles when difficulty is selected
  // Mix of rational equations and rational functions for variety
  useEffect(() => {
    if (difficulty) {
      const newPuzzles: Puzzle[] = [];
      const types: ('equation' | 'function')[] = [];
      for (let i = 0; i < PUZZLES_PER_DIFFICULTY; i++) {
        // Alternate between equations and functions, or randomize
        const useFunction = Math.random() < 0.5;
        if (useFunction) {
          newPuzzles.push(generateRationalFunction(difficulty));
          types.push('function');
        } else {
          newPuzzles.push(generateRationalEquation(difficulty));
          types.push('equation');
        }
      }
      setPuzzles(newPuzzles);
      setPuzzleTypes(types);
      setCurrentPuzzleIndex(0);
      setCodeDigits(Array(PUZZLES_PER_DIFFICULTY).fill(null));
      setUserAnswer('');
      setCurrentHintIndex(0);
      setIsComplete(false);
      setTimeRemaining(TIME_LIMITS[difficulty]); // Total time for all puzzles
    }
  }, [difficulty]);

  // Total timer for entire level (not per puzzle)
  useEffect(() => {
    if (difficulty && puzzles.length > 0 && !isComplete) {
      // Update timer every second
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1000) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            toast.error('Time is up! Level complete.');
            setIsComplete(true);
            return 0;
          }
          return prev - 1000;
        });
      }, 1000);

      // Auto-complete after total time limit
      timerRef.current = setTimeout(() => {
        toast.error('Time is up! Level complete.');
        setIsComplete(true);
      }, TIME_LIMITS[difficulty]);

      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
  }, [difficulty, puzzles.length, isComplete]);

  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleTimeUp = () => {
    // Time is tracked at level level, so this just marks completion
    setIsComplete(true);
  };

  const handleDifficultySelect = (selectedDifficulty: 'easy' | 'medium' | 'hard') => {
    setDifficulty(selectedDifficulty);
  };

  const handleSubmit = () => {
    if (!currentPuzzle || !difficulty) return;
    
    const isCorrect = validateAnswer(userAnswer, currentPuzzle.solution);

    if (isCorrect) {
      // Convert answer to code digit (0-9)
      const codeDigit = answerToCodeDigit(currentPuzzle.solution);
      
      // Update code digits array
      const newCodeDigits = [...codeDigits];
      newCodeDigits[currentPuzzleIndex] = codeDigit;
      setCodeDigits(newCodeDigits);
      
      toast.success(`Correct! Code digit ${currentPuzzleIndex + 1} unlocked: ${codeDigit} ✨`);
      
      // Check if all digits are filled
      const allFilled = newCodeDigits.every(d => d !== null);
      
      // Delay before moving to next puzzle to show the lock animation
      setTimeout(() => {
        if (currentPuzzleIndex < puzzles.length - 1) {
          setCurrentPuzzleIndex(currentPuzzleIndex + 1);
          setUserAnswer('');
          setCurrentHintIndex(0);
          setSolutionRevealed(false);
          // Timer continues for entire level, don't reset
        } else {
          // All questions completed
          setIsComplete(true);
          // Wait for Continue button - don't auto-advance
        }
      }, 1500);
    } else {
      toast.error('Incorrect! Try again.');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 600);
      setUserAnswer('');
      
      // Suggest solution purchase after incorrect answer
      toast.info('Need help? Buy full solution for 5 gems.', { duration: 3000 });
    }
  };

  const handleBuySolution = () => {
    if (!currentPuzzle || !difficulty) return;
    if (solutionRevealed) {
      toast.info('You already bought the full solution.');
      return;
    }
    if (gems < 5) {
      toast.error('Not enough gems! You need 5 gems for a full solution.');
      return;
    }
    if (onSpendGems(5)) {
      setCurrentHintIndex(currentPuzzle.hints.length);
      setSolutionRevealed(true);
      toast.success('Full solution unlocked!');
    }
  };

  const handleDigitError = (digitIndex: number) => {
    toast.error(`Digit ${digitIndex + 1} is not yet unlocked! Solve question ${digitIndex + 1} first.`);
  };

  // Show difficulty selection first
  if (!difficulty) {
    return (
      <DifficultySelection
        onSelect={handleDifficultySelect}
        onBack={onBack}
        theme="dungeon"
        title="Equation Dungeon"
        icon={Flame}
        timeLimits={{
          easy: '15 minutes total',
          medium: '12 minutes total',
          hard: '10 minutes total',
        }}
      />
    );
  }

  // Show completion screen
  if (isComplete) {
    const gemsEarned = GEMS_AWARDED[difficulty!];
    const finalCode = codeDigits.join('');
    
    const handleContinue = () => {
      onComplete(gemsEarned);
    };

    return (
      <div className="min-h-screen p-4 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Dungeon Background Image */}
        <div 
          className="fixed inset-0 z-0"
          style={{
            backgroundImage: 'url(/dungeon-background.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          {/* Overlay for better text readability */}
          <div className="absolute inset-0 bg-black/50" />
        </div>
        {/* Celebration particles */}
        <div className="absolute inset-0 pointer-events-none z-10">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={`celebration-${i}`}
              className="absolute w-2 h-2 bg-green-400 rounded-full animate-ping"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.15}s`,
              }}
            />
          ))}
        </div>

        <div className="max-w-2xl w-full text-center relative z-20 mb-8">
          <Card className="p-8 bg-card/90 backdrop-blur border-2 border-green-400/30">
            <div className="animate-fade-in space-y-6">
              <CheckCircle2 className="w-24 h-24 text-green-400 mx-auto animate-pulse" />
              <h2 className="text-4xl font-bold text-foreground mb-4">
                The Dungeon Gates Open!
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                You have solved all {PUZZLES_PER_DIFFICULTY} puzzles and unlocked the code lock!
              </p>
              
              {/* Final Code Display */}
              <div className="bg-background/50 rounded-lg p-6 border-2 border-green-400/30 mb-6">
                <p className="text-sm text-muted-foreground mb-2">Unlocked Code:</p>
                <div className="flex justify-center gap-3">
                  {codeDigits.map((digit, index) => (
                    <div
                      key={index}
                      className="w-16 h-20 rounded-lg bg-green-500 border-2 border-green-400 flex items-center justify-center text-4xl font-bold text-white shadow-glow"
                    >
                      {digit}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-3 font-mono">
                  Code: {finalCode}
                </p>
              </div>
              
              <div className="text-2xl mb-4">
                🚪✨🔓
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                The ancient mechanism slowly rotates and the massive stone doors slide apart,
                revealing the depths of the dungeon...
              </p>
              <div className="relative flex items-center justify-center gap-2 mb-4">
                <div className="text-2xl font-bold text-gem animate-glow flex items-center gap-2">
                  <img 
                    src="/gem.png" 
                    alt="Gem" 
                    className="w-8 h-8 object-contain animate-bounce"
                  />
                  <span>+{gemsEarned} Gems</span>
                </div>
                {/* Floating gem particles */}
                {Array.from({ length: 5 }).map((_, i) => (
                  <img
                    key={`gem-particle-${i}`}
                    src="/gem.png"
                    alt=""
                    className="absolute w-4 h-4 object-contain opacity-70 animate-ping"
                    style={{
                      animationDelay: `${i * 0.2}s`,
                      animationDuration: '1.5s',
                      left: `${40 + i * 5}%`,
                      top: `${-20 + Math.sin(i) * 10}%`,
                    }}
                  />
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Continue Button - Center-bottom, prominent */}
        <div className="relative z-20 w-full max-w-md px-4">
          <Button
            onClick={handleContinue}
            className="w-full bg-gradient-primary hover:shadow-gem text-xl py-6 font-bold animate-pulse-glow relative overflow-hidden"
            size="lg"
          >
            {/* Sparkle effects */}
            <div className="absolute inset-0 pointer-events-none">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={`sparkle-${i}`}
                  className="absolute w-2 h-2 bg-yellow-300 rounded-full animate-ping"
                  style={{
                    left: `${20 + i * 15}%`,
                    top: '50%',
                    animationDelay: `${i * 0.2}s`,
                  }}
                />
              ))}
            </div>
            <span className="relative z-10">Continue</span>
          </Button>
        </div>
      </div>
    );
  }

  if (puzzles.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div 
          className="fixed inset-0 z-0"
          style={{
            backgroundImage: 'url(/dungeon-background.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <div className="relative z-10 text-foreground">Loading puzzles...</div>
      </div>
    );
  }

  const currentPuzzle = puzzles[currentPuzzleIndex];
  
  if (!currentPuzzle) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div 
          className="fixed inset-0 z-0"
          style={{
            backgroundImage: 'url(/dungeon-background.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <div className="relative z-10 text-foreground">Loading puzzle...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-2 sm:p-3 md:p-4 relative overflow-hidden">
      {/* Dungeon Background Image */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: 'url(/dungeon-background.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-black/40" />
      </div>
      
      {/* Content Container */}
      <div className="max-w-6xl mx-auto relative z-10 px-2 sm:px-3 md:px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4 mb-4 sm:mb-5 md:mb-6">
          <Button onClick={onBack} variant="outline" className="border-accent/30 text-xs sm:text-sm py-1.5 sm:py-2 px-3 sm:px-4">
            <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            Back to Hub
          </Button>
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4 w-full sm:w-auto justify-between sm:justify-end">
            <GemCounter gems={gems} />
            <div className="flex items-center gap-1 sm:gap-2 bg-secondary/50 backdrop-blur px-2 sm:px-3 md:px-4 py-1 sm:py-1.5 md:py-2 rounded-full border border-accent/30">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
              <span className={`font-mono text-sm sm:text-base md:text-lg font-bold ${
                timeRemaining < 30000 ? 'text-red-400 animate-pulse' : 'text-foreground'
              }`}>
                {formatTime(timeRemaining)}
              </span>
            </div>
          </div>
        </div>

        {/* Main Content - Code Lock on left, Puzzle on right */}
        <div className={`grid ${orientation === 'landscape' && width < 1024 ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'} gap-4 sm:gap-5 md:gap-6 lg:gap-8 mb-4 sm:mb-5 md:mb-6`}>
          {/* Code Lock Mechanism - Prominently displayed */}
          <Card className="p-3 sm:p-4 md:p-6 bg-card/80 backdrop-blur">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-3 sm:mb-4 md:mb-6 text-center">Dungeon Code Lock</h2>
            <div className={`${isShaking ? 'animate-shake' : ''}`}>
              <CodeLock
                codeDigits={codeDigits}
                totalDigits={PUZZLES_PER_DIFFICULTY}
                onDigitError={handleDigitError}
                isComplete={isComplete}
              />
            </div>
            <div className="mt-3 sm:mt-4 text-center text-xs sm:text-sm text-muted-foreground">
              <p>Progress: {codeDigits.filter(d => d !== null).length} / {PUZZLES_PER_DIFFICULTY} digits unlocked</p>
              <p className="text-xs mt-1 sm:mt-2">
                Each correct answer fills a digit in the code lock
              </p>
            </div>
          </Card>

          {/* Puzzle Area */}
          <Card className="p-3 sm:p-4 md:p-6 bg-card/80 backdrop-blur">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4 mb-3 sm:mb-4">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold">
                {puzzleTypes[currentPuzzleIndex] === 'function' 
                  ? 'Solve the Function' 
                  : 'Solve the Equation'}
              </h2>
              <div className="text-xs sm:text-sm text-muted-foreground">
                Puzzle {currentPuzzleIndex + 1} / {PUZZLES_PER_DIFFICULTY}
              </div>
            </div>

            {/* Equation Display */}
            <div className="mb-4 sm:mb-5 md:mb-6 p-3 sm:p-4 md:p-6 bg-background/50 rounded-lg border-2 border-accent/30 overflow-x-auto">
              <div className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-mono text-center text-foreground py-2 sm:py-3 md:py-4 break-all">
                {currentPuzzle.equation}
              </div>
            </div>

            {/* Restrictions */}
            {currentPuzzle.restrictions && currentPuzzle.restrictions.length > 0 && (
              <div className="mb-4 sm:mb-5 md:mb-6 p-2 sm:p-3 md:p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <p className="text-xs sm:text-sm font-semibold text-yellow-200 mb-1 sm:mb-2">⚠️ Restrictions:</p>
                <p className="text-xs sm:text-sm text-yellow-100 break-words">
                  {currentPuzzle.restrictions.join(', ')}
                </p>
              </div>
            )}

            {/* Answer Input */}
            <div className="mb-4 sm:mb-5 md:mb-6 space-y-3 sm:space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">
                  Your Answer
                </label>
                <input
                  type="text"
                  inputMode="text"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && userAnswer.trim()) {
                      handleSubmit();
                    }
                  }}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-background border-2 border-accent/30 rounded-md text-foreground text-base sm:text-lg md:text-xl font-mono focus:border-accent focus:outline-none min-h-[44px]"
                  placeholder="Enter answer (e.g., x=1, x = 2, 3, 0.5, or 1/2)"
                  autoFocus
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Answer will become digit {currentPuzzleIndex + 1} of the code lock
                </p>
              </div>

              <Button 
                onClick={handleSubmit} 
                className="w-full bg-gradient-primary hover:shadow-glow text-sm sm:text-base md:text-lg py-4 sm:py-5 md:py-6 min-h-[44px]" 
                disabled={!userAnswer.trim()}
                size="lg"
              >
                Submit Answer
              </Button>
            </div>

            {/* Hints / Solution Section */}
            <div className="space-y-2 sm:space-y-3 border-t pt-3 sm:pt-4">
              <Button
                onClick={handleBuySolution}
                variant="outline"
                className="w-full border-accent/30 hover:bg-accent/10 text-xs sm:text-sm py-2 sm:py-3 min-h-[44px]"
                disabled={solutionRevealed || gems < 5}
              >
                <Lightbulb className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                Buy Full Solution (5 gems)
              </Button>

              {(currentHintIndex > 0 || solutionRevealed) && (
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm font-semibold text-accent">Step-by-step hints:</p>
                  {currentPuzzle.hints.slice(0, Math.max(currentHintIndex, solutionRevealed ? currentPuzzle.hints.length : 0)).map((hint, idx) => (
                    <div
                      key={idx}
                      className="p-2 sm:p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg animate-fade-in"
                    >
                      <p className="text-xs sm:text-sm text-blue-200 break-words">
                        <span className="font-semibold">Step {idx + 1}:</span> {hint}
                      </p>
                    </div>
                  ))}
                  {solutionRevealed && (
                    <div className="p-2 sm:p-3 bg-green-500/10 border border-green-500/30 rounded-lg animate-fade-in">
                      <p className="text-xs sm:text-sm text-green-200 break-words">
                        <span className="font-semibold">Answer:</span> x = {currentPuzzle.solution}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Difficulty Info */}
        <div className="text-center px-2">
          <Card className="p-2 sm:p-3 md:p-4 bg-card/50 backdrop-blur inline-block">
            <p className="text-xs sm:text-sm text-muted-foreground">
              Difficulty: <span className="font-semibold text-foreground capitalize">{difficulty}</span> • 
              {' '}Time per puzzle: {difficulty === 'easy' ? '3 min' : difficulty === 'medium' ? '4 min' : '5 min'}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};
