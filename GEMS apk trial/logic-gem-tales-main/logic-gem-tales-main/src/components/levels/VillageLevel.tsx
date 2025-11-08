import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Lightbulb, Clock, CheckCircle2, Sparkles, Gem } from 'lucide-react';
import { generateCrossnumberPuzzle, CrossnumberPuzzle, Clue } from '@/lib/crossnumberGenerator';
import { GemCounter } from '@/components/ui/GemCounter';
import { toast } from 'sonner';
import { DifficultySelection } from '@/components/DifficultySelection';
import { Castle } from 'lucide-react';
import { useAudioManager } from '@/hooks/useAudioManager';
import { useOrientation } from '@/hooks/useOrientation';

interface VillageLevelProps {
  onBack: () => void;
  onComplete: (gemsEarned: number) => void;
  gems: number;
  onSpendGems: (cost: number) => boolean;
}

const TIME_LIMITS = {
  easy: 15 * 60 * 1000, // 15 minutes
  medium: 12 * 60 * 1000, // 12 minutes
  hard: 10 * 60 * 1000, // 10 minutes
};

const GEMS_AWARDED = {
  easy: 25,
  medium: 30,
  hard: 35,
};

const CLUE_COUNTS = {
  easy: { min: 8, max: 10 },
  medium: { min: 12, max: 15 },
  hard: { min: 18, max: 20 },
};

interface CellState {
  value: string;
  isCorrect: boolean;
  isWrong: boolean;
  isShaking: boolean;
}

export const VillageLevel = ({ onBack, onComplete, gems, onSpendGems }: VillageLevelProps) => {
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | null>(null);
  const [puzzle, setPuzzle] = useState<CrossnumberPuzzle | null>(null);
  const [cellStates, setCellStates] = useState<Map<string, CellState>>(new Map());
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [activeClue, setActiveClue] = useState<Clue | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [revealedAnswers, setRevealedAnswers] = useState<Set<string>>(new Set()); // clue ids
  const [stepHintsShown, setStepHintsShown] = useState<Set<string>>(new Set()); // clue ids
  const [cellSize, setCellSize] = useState(40);
  const [activeClueInput, setActiveClueInput] = useState('');
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const { playTrack, stopMusic } = useAudioManager();
  const { width, orientation } = useOrientation();
  
  // Play village music when difficulty is selected
  useEffect(() => {
    if (difficulty) {
      playTrack('village');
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

  // Calculate responsive cell size based on available width and grid size
  useEffect(() => {
    if (!puzzle || !gridContainerRef.current) return;
    
    const updateCellSize = () => {
      const container = gridContainerRef.current;
      if (!container) return;
      
      const containerWidth = container.clientWidth;
      const gap = 4; // 0.25rem = 4px
      const padding = 16; // Container padding
      const availableWidth = containerWidth - padding * 2;
      
      // Calculate max cell size based on available width
      // Account for gaps between cells
      const maxCellSize = Math.floor((availableWidth - (gap * (puzzle.size - 1))) / puzzle.size);
      
      // Set responsive cell sizes with min/max constraints
      let newCellSize: number;
      if (width < 640) {
        // Mobile: smaller cells, min 28px
        newCellSize = Math.max(28, Math.min(maxCellSize, 35));
      } else if (width < 1024) {
        // Tablet: medium cells
        newCellSize = Math.max(32, Math.min(maxCellSize, 40));
      } else {
        // Desktop: larger cells
        newCellSize = Math.max(36, Math.min(maxCellSize, 45));
      }
      
      setCellSize(newCellSize);
    };
    
    updateCellSize();
    window.addEventListener('resize', updateCellSize);
    
    return () => window.removeEventListener('resize', updateCellSize);
  }, [puzzle, width, orientation]);

  // Initialize puzzle when difficulty is selected
  useEffect(() => {
    if (difficulty) {
      const newPuzzle = generateCrossnumberPuzzle(difficulty);
      setPuzzle(newPuzzle);
      setCellStates(new Map());
      setSelectedCell(null);
      setActiveClue(null);
      setIsComplete(false);
      setTimeRemaining(TIME_LIMITS[difficulty]);
      setMistakeCount(0);
      setRevealedAnswers(new Set());
      setStepHintsShown(new Set());
      
      // Initialize cell states
      const newCellStates = new Map<string, CellState>();
      newPuzzle.grid.forEach((row) => {
        row.forEach((cell) => {
          if (cell.isFilled) {
            newCellStates.set(`${cell.row},${cell.col}`, {
              value: '',
              isCorrect: false,
              isWrong: false,
              isShaking: false,
            });
          }
        });
      });
      setCellStates(newCellStates);
    }
  }, [difficulty]);

  // Timer
  useEffect(() => {
    if (difficulty && !isComplete) {
      setTimeRemaining(TIME_LIMITS[difficulty]);

      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1000) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            toast.error('Time is up!');
            handleTimeUp();
            return 0;
          }
          return prev - 1000;
        });
      }, 1000);

      timerRef.current = setTimeout(() => {
        toast.error('Time is up!');
        handleTimeUp();
      }, TIME_LIMITS[difficulty]);

      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }
  }, [difficulty, isComplete]);

  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleTimeUp = () => {
    setIsComplete(true);
    const correctlyFilled = Array.from(cellStates.values()).filter(c => c.isCorrect).length;
    const totalCells = puzzle?.grid.flat().filter(c => c.isFilled).length || 1;
    const progress = correctlyFilled / totalCells;
    const gemsEarned = Math.floor(GEMS_AWARDED[difficulty!] * Math.max(0.3, progress));
    setTimeout(() => {
      onComplete(gemsEarned);
    }, 2000);
  };

  const handleDifficultySelect = (selectedDifficulty: 'easy' | 'medium' | 'hard') => {
    setDifficulty(selectedDifficulty);
  };

  const handleCellClick = (row: number, col: number) => {
    if (!puzzle) return;
    
    const cell = puzzle.grid[row][col];
    if (!cell.isFilled) return;

    setSelectedCell({ row, col });

    // Find and display the active clue
    let clue: Clue | null = null;
    
    if (cell.isStartOfAcross && cell.acrossClueNumber) {
      clue = puzzle.acrossClues.find(c => c.number === cell.acrossClueNumber) || null;
    } else if (cell.isStartOfDown && cell.downClueNumber) {
      clue = puzzle.downClues.find(c => c.number === cell.downClueNumber) || null;
    } else {
      // Find clue that contains this cell
      clue = [...puzzle.acrossClues, ...puzzle.downClues].find(c =>
        c.cells.some(cell => cell.row === row && cell.col === col)
      ) || null;
    }

    setActiveClue(clue);
    // Initialize the input for the newly active clue from current cell states
    if (clue) {
      const initial = clue.cells
        .map((c) => (cellStates.get(`${c.row},${c.col}`)?.value || ''))
        .join('');
      setActiveClueInput(initial);
    } else {
      setActiveClueInput('');
    }
  };

  const handleDigitInput = (digit: string) => {
    if (!selectedCell || !puzzle) return;

    const cellKey = `${selectedCell.row},${selectedCell.col}`;
    const currentState = cellStates.get(cellKey) || {
      value: '',
      isCorrect: false,
      isWrong: false,
      isShaking: false,
    };

    // For single-digit input, replace; for multi-digit, append
    const newValue = digit;
    
    const newState: CellState = {
      ...currentState,
      value: newValue,
      isWrong: false,
      isShaking: false,
    };

    // Update cell state first
    const updatedStates = new Map(cellStates);
    updatedStates.set(cellKey, newState);
    setCellStates(updatedStates);

    // Check if clue is complete and validate after state update
    setTimeout(() => {
      checkClueCompletion(selectedCell.row, selectedCell.col, newValue, updatedStates);
    }, 50);
  };

  const handleClueInputChange = (text: string) => {
    if (!activeClue) return;
    // allow digits, x/X, =, -, . and trim to clue length; normalize X->x
    const normalized = text
      .replace(/X/g, 'x')
      .split('')
      .filter((ch) => /[0-9x=.-]/.test(ch))
      .join('')
      .slice(0, activeClue.length);
    setActiveClueInput(normalized);
  };

  const applyActiveClueInputToGrid = () => {
    if (!activeClue || !puzzle) return;
    const text = (activeClueInput || '').padEnd(activeClue.length, '');
    const updatedStates = new Map(cellStates);
    activeClue.cells.forEach((c, idx) => {
      const key = `${c.row},${c.col}`;
      const current = updatedStates.get(key) || { value: '', isCorrect: false, isWrong: false, isShaking: false };
      updatedStates.set(key, { ...current, value: text[idx] || '' });
    });
    setCellStates(updatedStates);
    // trigger validation for this clue shortly
    const last = activeClue.cells[activeClue.cells.length - 1];
    setTimeout(() => {
      checkClueCompletion(last.row, last.col, text[text.length - 1] || '', updatedStates);
    }, 50);
  };

  // Keyboard input: allow digits, x, =, -, . and backspace to clear
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!selectedCell || !puzzle) return;
      const key = e.key;
      if (/^[0-9xX=.-]$/.test(key)) {
        const ch = key === 'X' ? 'x' : key;
        handleDigitInput(ch);
      } else if (key === 'Backspace') {
        const cellKey = `${selectedCell.row},${selectedCell.col}`;
        setCellStates(prev => {
          const newMap = new Map(prev);
          const state = newMap.get(cellKey);
          if (state) {
            newMap.set(cellKey, { ...state, value: '' });
          }
          return newMap;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCell, puzzle]);

  const checkClueCompletion = (row: number, col: number, newValue: string, currentStates: Map<string, CellState>) => {
    if (!puzzle) return;

    const allClues = [...puzzle.acrossClues, ...puzzle.downClues];
    const updatedStates = new Map(currentStates);
    let shouldCheckComplete = false;
    
    allClues.forEach((clue) => {
      const clueCells = clue.cells;
      const isPartOfClue = clueCells.some(c => c.row === row && c.col === col);
      
      if (isPartOfClue) {
        // Build answer from all cells in clue using current states
        const answer = clueCells
          .map((c) => {
            const key = `${c.row},${c.col}`;
            const state = updatedStates.get(key);
            // Use new value if this is the current cell, otherwise use existing value
            if (c.row === row && c.col === col) {
              return newValue;
            }
            return state?.value || '';
          })
          .join('');

        // Only validate if answer is complete
        if (answer.length === clue.length) {
          const isCorrect = answer === clue.answer;
          
          // Update all cells in this clue
          clueCells.forEach((c) => {
            const key = `${c.row},${c.col}`;
            const currentState = updatedStates.get(key) || {
              value: '',
              isCorrect: false,
              isWrong: false,
              isShaking: false,
            };
            
            const cellValue = c.row === row && c.col === col ? newValue : (currentState.value || '');
            
            updatedStates.set(key, {
              value: cellValue,
              isCorrect: isCorrect,
              isWrong: !isCorrect,
              isShaking: !isCorrect,
            });

            // Remove shake animation after delay
            if (!isCorrect) {
              setTimeout(() => {
                setCellStates(prev => {
                  const newMap = new Map(prev);
                  const state = newMap.get(key);
                  if (state) {
                    newMap.set(key, { ...state, isShaking: false });
                  }
                  return newMap;
                });
              }, 600);
            }
          });

          if (isCorrect) {
            toast.success(`Clue ${clue.number} ${clue.direction} is correct!`);
            shouldCheckComplete = true;
          } else {
            const newMistakeCount = mistakeCount + 1;
            setMistakeCount(newMistakeCount);
            toast.error('Incorrect answer!');
            
            // Show free step hint after 2 mistakes
            if (newMistakeCount >= 2 && !stepHintsShown.has(clue.id)) {
              setStepHintsShown(new Set([...stepHintsShown, clue.id]));
              toast.info('Free step hint available! Check the clue area.');
            }
          }
        }
      }
    });

    // Update states with correct/wrong markers
    setCellStates(updatedStates);

    if (shouldCheckComplete) {
      setTimeout(() => checkPuzzleComplete(), 100);
    }
  };

  const checkPuzzleComplete = () => {
    if (!puzzle) return;

    const allClues = [...puzzle.acrossClues, ...puzzle.downClues];
    const allCorrect = allClues.every((clue) => {
      const answer = clue.cells
        .map((c) => {
          const key = `${c.row},${c.col}`;
          return cellStates.get(key)?.value || '';
        })
        .join('');
      return answer === clue.answer;
    });

    if (allCorrect) {
      setIsComplete(true);
      // Wait for Continue button - don't auto-advance
    }
  };

  const handleRevealAnswer = (clueId: string) => {
    if (gems < 5) {
      toast.error('Not enough gems! You need 5 gems to reveal an answer.');
      return;
    }

    if (!puzzle) return;

    const clue = [...puzzle.acrossClues, ...puzzle.downClues].find(c => c.id === clueId);
    if (!clue) return;

    if (onSpendGems(5)) {
      setRevealedAnswers(new Set([...revealedAnswers, clueId]));
      
      // Fill in the answer
      clue.cells.forEach((c, index) => {
        const key = `${c.row},${c.col}`;
        const digit = clue.answer[index];
        setCellStates(prev => {
          const newMap = new Map(prev);
          const currentState = newMap.get(key) || {
            value: '',
            isCorrect: false,
            isWrong: false,
            isShaking: false,
          };
          newMap.set(key, {
            ...currentState,
            value: digit,
            isCorrect: true,
          });
          return newMap;
        });
      });

      toast.success(`Answer revealed for clue ${clue.number}!`);
      setTimeout(() => checkPuzzleComplete(), 100);
    }
  };

  const getStepHint = (clue: Clue): string => {
    // Extract the first step from the clue text or generate a hint
    if (clue.clue.includes('Simplify')) {
      return 'Factor the numerator and cancel common terms with the denominator.';
    } else if (clue.clue.includes('Solve')) {
      return 'Cross-multiply both sides of the equation to eliminate fractions.';
    } else if (clue.clue.includes('/')) {
      return 'Start by identifying restrictions (values that make denominators zero).';
    }
    return 'Begin by isolating the variable or simplifying the expression.';
  };

  // Show difficulty selection first
  if (!difficulty) {
    return (
      <DifficultySelection
        onSelect={handleDifficultySelect}
        onBack={onBack}
        theme="village"
        title="Village of Values"
        icon={Castle}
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
    const correctlyFilled = Array.from(cellStates.values()).filter(c => c.isCorrect).length;
    const totalCells = puzzle?.grid.flat().filter(c => c.isFilled).length || 1;
    const isFullyComplete = correctlyFilled === totalCells;

    const handleContinue = () => {
      if (isFullyComplete) {
        onComplete(GEMS_AWARDED[difficulty!]);
      } else {
        // Partial completion - award based on progress
        const progress = correctlyFilled / totalCells;
        const gemsEarned = Math.floor(GEMS_AWARDED[difficulty!] * Math.max(0.3, progress));
        onComplete(gemsEarned);
      }
    };

    return (
      <div className="min-h-screen p-4 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Village Background Image */}
        <div 
          className="fixed inset-0 z-0"
          style={{
            backgroundImage: 'url(/village-background.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          {/* Overlay for better text readability */}
          <div className="absolute inset-0 bg-black/40" />
        </div>
        {/* Lantern lighting animation */}
        <div className="absolute inset-0 pointer-events-none z-10">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={`lantern-${i}`}
              className="absolute w-3 h-3 bg-yellow-300 rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.2}s`,
                animationDuration: '2s',
              }}
            />
          ))}
        </div>

        <div className="max-w-2xl w-full text-center relative z-20 mb-8">
          <Card className="p-8 bg-card/90 backdrop-blur border-2 border-yellow-400/30">
            <div className="animate-fade-in space-y-6">
              {isFullyComplete ? (
                <>
                  <div className="text-6xl mb-4 animate-pulse-glow">✨🏮💎</div>
                  <h2 className="text-4xl font-bold text-foreground mb-4">
                    The GEMS of Clarity are Whole Again!
                  </h2>
                  <p className="text-lg text-muted-foreground mb-2">
                    You have restored balance to the realm.
                  </p>
                  <p className="text-sm text-muted-foreground mb-6">
                    Lanterns light up sequentially across the elf village as the magical energy flows.
                  </p>
                  <div className="relative flex items-center justify-center gap-2 mb-4">
                    <div className="text-3xl font-bold text-gem animate-glow flex items-center gap-2">
                      <img 
                        src="/gem.png" 
                        alt="Gem" 
                        className="w-10 h-10 object-contain animate-bounce"
                      />
                      <span>+{GEMS_AWARDED[difficulty!]} Gems</span>
                    </div>
                    {/* Floating gem particles */}
                    {Array.from({ length: 5 }).map((_, i) => (
                      <img
                        key={`gem-particle-${i}`}
                        src="/gem.png"
                        alt=""
                        className="absolute w-5 h-5 object-contain opacity-70 animate-ping"
                        style={{
                          animationDelay: `${i * 0.2}s`,
                          animationDuration: '1.5s',
                          left: `${40 + i * 5}%`,
                          top: `${-20 + Math.sin(i) * 10}%`,
                        }}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                  <h2 className="text-3xl font-bold mb-4">Time's Up!</h2>
                  <p className="text-muted-foreground mb-4">
                    You completed {correctlyFilled} of {totalCells} cells.
                  </p>
                  <div className="relative flex items-center justify-center gap-2 mb-4">
                    <div className="text-xl font-bold text-gem animate-glow flex items-center gap-2">
                      <img 
                        src="/gem.png" 
                        alt="Gem" 
                        className="w-8 h-8 object-contain animate-bounce"
                      />
                      <span>+{Math.floor(GEMS_AWARDED[difficulty!] * Math.max(0.3, correctlyFilled / totalCells))} Gems</span>
                    </div>
                    {/* Floating gem particles */}
                    {Array.from({ length: 3 }).map((_, i) => (
                      <img
                        key={`gem-particle-partial-${i}`}
                        src="/gem.png"
                        alt=""
                        className="absolute w-4 h-4 object-contain opacity-60 animate-ping"
                        style={{
                          animationDelay: `${i * 0.2}s`,
                          animationDuration: '1.5s',
                          left: `${40 + i * 5}%`,
                          top: `${-15 + Math.sin(i) * 10}%`,
                        }}
                      />
                    ))}
                  </div>
                </>
              )}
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

  if (!puzzle) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div 
          className="fixed inset-0 z-0"
          style={{
            backgroundImage: 'url(/village-background.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <div className="absolute inset-0 bg-black/30" />
        </div>
        <div className="relative z-10 text-foreground">Generating puzzle...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-2 sm:p-3 md:p-4 relative overflow-hidden">
      {/* Village Background Image */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: 'url(/village-background.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-black/25" />
      </div>
      
      {/* Background effects - waterfalls, crystal bridges, glowing trees */}
      <div className="absolute inset-0 pointer-events-none z-5">
        {/* Glowing particles */}
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={`particle-${i}`}
            className="absolute w-1 h-1 bg-yellow-200 rounded-full animate-float opacity-60"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${4 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto relative z-10 px-2 sm:px-3 md:px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4 mb-4 sm:mb-5 md:mb-6">
          <Button onClick={onBack} variant="outline" className="border-accent/30 text-xs sm:text-sm py-1.5 sm:py-2 px-3 sm:px-4">
            <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            Back to Hub
          </Button>
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4 w-full sm:w-auto justify-between sm:justify-end">
            <GemCounter gems={gems} />
            <div className={`flex items-center gap-1 sm:gap-2 bg-secondary/50 backdrop-blur px-2 sm:px-3 md:px-4 py-1 sm:py-1.5 md:py-2 rounded-full border border-accent/30 ${
              timeRemaining < 120000 ? 'border-red-400' : ''
            }`}>
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
              <span className={`font-mono text-sm sm:text-base md:text-lg font-bold ${
                timeRemaining < 120000 ? 'text-red-400 animate-pulse' : 'text-foreground'
              }`}>
                {formatTime(timeRemaining)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
          {/* Left: Clue Panel */}
          <div className="lg:col-span-1 space-y-3 sm:space-y-4">
            {/* Active Clue Display */}
            {activeClue && (
              <Card className="p-3 sm:p-4 md:p-6 bg-card/80 backdrop-blur border-2 border-accent/30">
                <div className="flex items-center justify-between mb-2 sm:mb-3 md:mb-4">
                  <h3 className="text-base sm:text-lg md:text-xl font-bold">
                    Clue {activeClue.number} {activeClue.direction === 'across' ? 'Across' : 'Down'}
                  </h3>
                  {revealedAnswers.has(activeClue.id) && (
                    <div className="text-xs bg-gem/20 text-gem px-2 py-1 rounded">Revealed</div>
                  )}
                </div>
                <p className="text-sm sm:text-base md:text-lg mb-2 sm:mb-3 md:mb-4 break-words">{activeClue.clue}</p>
                <div className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3 md:mb-4">
                  Answer length: {activeClue.length} characters
                </div>

                {/* Per-clue answer input */}
                <div className="mb-2 sm:mb-3 md:mb-4 space-y-2">
                  <input
                    type="text"
                    value={activeClueInput}
                    onChange={(e) => handleClueInputChange(e.target.value)}
                    placeholder={`Type answer (e.g., x=3)`}
                    className="w-full px-3 py-2 rounded border bg-background/60 border-border font-mono text-sm sm:text-base"
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={applyActiveClueInputToGrid}
                      className="min-h-[40px]"
                      size="sm"
                    >
                      Apply to Grid
                    </Button>
                    <Button
                      variant="outline"
                      className="min-h-[40px]"
                      size="sm"
                      onClick={() => {
                        if (!activeClue) return;
                        const updated = new Map(cellStates);
                        activeClue.cells.forEach((c) => {
                          const key = `${c.row},${c.col}`;
                          const cur = updated.get(key) || { value: '', isCorrect: false, isWrong: false, isShaking: false };
                          updated.set(key, { ...cur, value: '' });
                        });
                        setCellStates(updated);
                        setActiveClueInput('');
                      }}
                    >
                      Clear Clue Cells
                    </Button>
                  </div>
                </div>

                {/* Step Hint */}
                {stepHintsShown.has(activeClue.id) && (
                  <div className="mb-2 sm:mb-3 md:mb-4 p-2 sm:p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg animate-fade-in">
                    <p className="text-xs sm:text-sm text-blue-200 break-words">
                      <strong>Step Hint:</strong> {getStepHint(activeClue)}
                    </p>
                  </div>
                )}

                {/* Hint Buttons */}
                <div className="space-y-2">
                  {!stepHintsShown.has(activeClue.id) && mistakeCount >= 2 && (
                    <Button
                      onClick={() => setStepHintsShown(new Set([...stepHintsShown, activeClue.id]))}
                      variant="outline"
                      className="w-full border-blue-400/30 text-xs sm:text-sm min-h-[44px]"
                      size="sm"
                    >
                      <Lightbulb className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      Show Step Hint (Free)
                    </Button>
                  )}
                  {!revealedAnswers.has(activeClue.id) && (
                    <Button
                      onClick={() => {
                        // Buy solution: show steps and reveal answer for this clue
                        setStepHintsShown(new Set([...stepHintsShown, activeClue.id]));
                        handleRevealAnswer(activeClue.id);
                      }}
                      variant="outline"
                      className="w-full border-gem/30 text-xs sm:text-sm min-h-[44px]"
                      size="sm"
                      disabled={gems < 5}
                    >
                      <Gem className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      Buy Solution (5 gems)
                    </Button>
                  )}
                </div>
              </Card>
            )}

            {/* All Clues List */}
            <Card className="p-3 sm:p-4 md:p-6 bg-card/80 backdrop-blur max-h-[400px] sm:max-h-[500px] md:max-h-[600px] overflow-y-auto">
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <h3 className="text-base sm:text-lg font-bold mb-2 sm:mb-3 flex items-center gap-1 sm:gap-2">
                    <span className="text-accent">Across</span>
                    <span className="text-xs sm:text-sm text-muted-foreground">
                      ({puzzle.acrossClues.length})
                    </span>
                  </h3>
                  <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                    {puzzle.acrossClues.map((clue) => {
                      const isActive = activeClue?.id === clue.id;
                      const isRevealed = revealedAnswers.has(clue.id);
                      
                      return (
                        <div
                          key={clue.id}
                          onClick={() => {
                            const startCell = clue.cells[0];
                            handleCellClick(startCell.row, startCell.col);
                          }}
                          className={`p-1.5 sm:p-2 rounded border cursor-pointer transition-all min-h-[44px] ${
                            isActive
                              ? 'bg-accent/20 border-accent border-2'
                              : 'bg-card/50 border-border hover:bg-accent/10'
                          } ${isRevealed ? 'opacity-75' : ''}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold">{clue.number}.</span>
                            {isRevealed && <Gem className="w-3 h-3 text-gem" />}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2 break-words">
                            {clue.clue}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t pt-3 sm:pt-4">
                  <h3 className="text-base sm:text-lg font-bold mb-2 sm:mb-3 flex items-center gap-1 sm:gap-2">
                    <span className="text-accent">Down</span>
                    <span className="text-xs sm:text-sm text-muted-foreground">
                      ({puzzle.downClues.length})
                    </span>
                  </h3>
                  <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                    {puzzle.downClues.map((clue) => {
                      const isActive = activeClue?.id === clue.id;
                      const isRevealed = revealedAnswers.has(clue.id);
                      
                      return (
                        <div
                          key={clue.id}
                          onClick={() => {
                            const startCell = clue.cells[0];
                            handleCellClick(startCell.row, startCell.col);
                          }}
                          className={`p-2 rounded border cursor-pointer transition-all ${
                            isActive
                              ? 'bg-accent/20 border-accent border-2'
                              : 'bg-card/50 border-border hover:bg-accent/10'
                          } ${isRevealed ? 'opacity-75' : ''}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold">{clue.number}.</span>
                            {isRevealed && <Gem className="w-3 h-3 text-gem" />}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {clue.clue}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right: Grid and Input */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-5 md:space-y-6">
            <Card className="p-3 sm:p-4 md:p-6 bg-card/80 backdrop-blur">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-3 md:mb-4">Crossnumber Grid</h2>
              <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                Click a cell to view its clue, then type the character(s) using your keyboard.
              </p>

              {/* Grid */}
              <div 
                ref={gridContainerRef}
                className="flex justify-center mb-4 sm:mb-6 overflow-x-auto overflow-y-visible"
              >
                <div 
                  className="grid gap-0.5 sm:gap-1 inline-grid"
                  style={{ 
                    gridTemplateColumns: `repeat(${puzzle.size}, ${cellSize}px)`,
                    gridTemplateRows: `repeat(${puzzle.size}, ${cellSize}px)`,
                  }}
                >
                  {puzzle.grid.flat().map((cell) => {
                    const cellKey = `${cell.row},${cell.col}`;
                    const state = cellStates.get(cellKey);
                    const isSelected =
                      selectedCell?.row === cell.row && selectedCell?.col === cell.col;

                    // Responsive font sizes based on cell size
                    const clueNumberSize = cellSize < 32 ? 'text-[8px]' : cellSize < 40 ? 'text-[9px]' : 'text-[10px]';
                    const valueSize = cellSize < 32 ? 'text-sm' : cellSize < 40 ? 'text-base' : 'text-lg';
                    const sparkleSize = cellSize < 32 ? 'w-3 h-3' : cellSize < 40 ? 'w-3.5 h-3.5' : 'w-4 h-4';

                    if (!cell.isFilled) {
                      return (
                        <div 
                          key={cell.id} 
                          className="bg-background"
                          style={{ width: cellSize, height: cellSize }}
                        />
                      );
                    }

                    return (
                      <div
                        key={cell.id}
                        onClick={() => handleCellClick(cell.row, cell.col)}
                        className={`border-2 flex flex-col items-center justify-center cursor-pointer transition-all relative min-h-[44px] ${
                          isSelected
                            ? 'bg-accent/30 border-accent border-2 scale-110 z-10'
                            : state?.isCorrect
                            ? 'bg-yellow-500/20 border-yellow-400 shadow-glow'
                            : state?.isWrong || state?.isShaking
                            ? 'bg-red-500/20 border-red-400 animate-shake'
                            : 'bg-card border-border hover:bg-accent/20'
                        }`}
                        style={{ 
                          width: cellSize, 
                          height: cellSize,
                          minWidth: cellSize,
                          minHeight: cellSize,
                        }}
                      >
                        {/* Clue number in top-left */}
                        {(cell.isStartOfAcross || cell.isStartOfDown) && (
                          <span className={`absolute top-0 left-0 ${clueNumberSize} font-bold text-muted-foreground leading-none p-0.5`}>
                            {cell.acrossClueNumber || cell.downClueNumber}
                          </span>
                        )}
                        {/* Cell value */}
                        <span className={`${valueSize} font-mono ${
                          state?.isCorrect ? 'text-yellow-300 font-bold' : 'text-foreground'
                        }`}>
                          {state?.value || ''}
                        </span>
                        {/* Correct answer sparkle effect */}
                        {state?.isCorrect && (
                          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                            <Sparkles className={`${sparkleSize} text-yellow-400 animate-pulse`} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => {
                    if (!puzzle) return;
                    const updated = new Map(cellStates);
                    let allCorrect = true;
                    puzzle.grid.forEach((row) => {
                      row.forEach((cell) => {
                        if (!cell.isFilled) return;
                        const key = `${cell.row},${cell.col}`;
                        const state = updated.get(key) || { value: '', isCorrect: false, isWrong: false, isShaking: false };
                        const isCorrect = state.value === cell.value;
                        updated.set(key, { ...state, isCorrect, isWrong: !isCorrect, isShaking: !isCorrect });
                        if (!isCorrect) allCorrect = false;
                      });
                    });
                    setCellStates(updated);
                    if (allCorrect) {
                      toast.success('All answers correct!');
                      setIsComplete(true);
                      const total = puzzle.grid.flat().filter(c => c.isFilled).length || 1;
                      const gemsEarned = Math.floor(GEMS_AWARDED[difficulty!] * 1);
                      setTimeout(() => onComplete(gemsEarned), 800);
                    } else {
                      toast.info('Some cells are incorrect. Keep trying!');
                      // remove shake after brief delay
                      setTimeout(() => {
                        setCellStates(prev => {
                          const nm = new Map(prev);
                          nm.forEach((s, k) => { if (s.isShaking) nm.set(k, { ...s, isShaking: false }); });
                          return nm;
                        });
                      }, 600);
                    }
                  }}
                  className="min-h-[44px]"
                >
                  Submit
                </Button>
              </div>

              {/* Progress */}
              <div className="mt-3 sm:mt-4 text-center text-xs sm:text-sm text-muted-foreground space-y-1">
                <p>
                  Correct cells: {Array.from(cellStates.values()).filter(c => c.isCorrect).length} / {puzzle.grid.flat().filter(c => c.isFilled).length}
                </p>
                <div className="w-full bg-muted/30 rounded-full h-1.5 sm:h-2 mt-1 sm:mt-2">
                  <div 
                    className="bg-gradient-to-r from-yellow-500 to-yellow-400 h-1.5 sm:h-2 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${(Array.from(cellStates.values()).filter(c => c.isCorrect).length / puzzle.grid.flat().filter(c => c.isFilled).length) * 100}%` 
                    }}
                  />
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
