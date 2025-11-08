import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Lightbulb, Clock, CheckCircle2, Leaf, Sparkles } from 'lucide-react';
import { generateRationalEquation } from '@/lib/puzzleGenerator';
import { generateRationalFunction } from '@/lib/practiceGenerator';
import { generateSentence, GeneratedSentence } from '@/lib/sentenceGenerator';
import { Puzzle } from '@/types/game';
import { GemCounter } from '@/components/ui/GemCounter';
import { toast } from 'sonner';
import { validateAnswer } from '@/lib/answerValidator';
import { DifficultySelection } from '@/components/DifficultySelection';
import { Trees } from 'lucide-react';
import { useAudioManager } from '@/hooks/useAudioManager';

interface ForestLevelProps {
  onBack: () => void;
  onComplete: (gemsEarned: number) => void;
  gems: number;
  onSpendGems: (cost: number) => boolean;
}

const TIME_LIMITS = {
  easy: 15 * 60 * 1000, // 15 minutes total
  medium: 12 * 60 * 1000, // 12 minutes total
  hard: 10 * 60 * 1000, // 10 minutes total
};

const GEMS_AWARDED = {
  easy: 15,
  medium: 20,
  hard: 25,
};

const PROBLEM_COUNTS = {
  easy: 3,   // Easy → 3 problems
  medium: 5, // Medium → 5 problems
  hard: 7,   // Hard → 7 problems
};

// Generate sentence with exact word count
const generateSentenceWithWordCount = (difficulty: 'easy' | 'medium' | 'hard'): GeneratedSentence => {
  const targetWordCount = PROBLEM_COUNTS[difficulty];
  let sentence: GeneratedSentence;
  let attempts = 0;
  
  // Try to generate a sentence with the target word count
  while (attempts < 50) {
    sentence = generateSentence(difficulty);
    const wordCount = sentence.words.length;
    
    // If word count matches, return it
    if (wordCount === targetWordCount) {
      return sentence;
    }
    
    attempts++;
  }
  
  // Fallback: generate and pad/trim to exact count
  sentence = generateSentence(difficulty);
  const currentWords = sentence.words;
  
  if (currentWords.length < targetWordCount) {
    // Add placeholder words (shouldn't happen often with our templates)
    const pool = difficulty === 'easy' 
      ? ['and', 'with', 'the', 'to', 'in']
      : difficulty === 'medium'
      ? ['through', 'using', 'with', 'by', 'via']
      : ['through', 'systematic', 'comprehensive', 'precise', 'logical'];
    
    while (currentWords.length < targetWordCount) {
      const word = pool[Math.floor(Math.random() * pool.length)];
      currentWords.push({
        id: `word-${currentWords.length}-${Date.now()}-${Math.random()}`,
        text: word,
        position: null,
        isLocked: false,
      });
    }
    
    // Reconstruct sentence
    const newSentence = currentWords.map(w => w.text).join(' ') + '.';
    return {
      words: currentWords,
      sentence: newSentence,
    };
  } else if (currentWords.length > targetWordCount) {
    // Trim to exact count
    const trimmedWords = currentWords.slice(0, targetWordCount);
    const newSentence = trimmedWords.map(w => w.text).join(' ') + '.';
    return {
      words: trimmedWords,
      sentence: newSentence,
    };
  }
  
  return sentence;
};

interface UnlockedWord {
  id: string;
  text: string;
  slotPosition: number; // Fixed slot position (randomized on unlock)
  targetPosition: number | null; // Correct position in sentence (null if not placed correctly)
  isGlowing: boolean; // Glow effect on unlock
}

export const ForestLevel = ({ onBack, onComplete, gems, onSpendGems }: ForestLevelProps) => {
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | null>(null);
  const [currentSentence, setCurrentSentence] = useState<GeneratedSentence | null>(null);
  const [unlockedWords, setUnlockedWords] = useState<UnlockedWord[]>([]);
  const [currentEquation, setCurrentEquation] = useState<Puzzle | null>(null);
  const [equationIndex, setEquationIndex] = useState(0);
  const [wordUnlockOrder, setWordUnlockOrder] = useState<number[]>([]); // Random order for unlocking words
  const [unlockedWordIds, setUnlockedWordIds] = useState<Set<string>>(new Set());
  const [userAnswer, setUserAnswer] = useState('');
  const [slotAssignments, setSlotAssignments] = useState<Map<number, string>>(new Map()); // slot index -> word id
  const [wordSlots, setWordSlots] = useState<Map<string, number>>(new Map()); // word id -> slot index
  const [draggedWord, setDraggedWord] = useState<string | null>(null);
  const [draggedOverSlot, setDraggedOverSlot] = useState<number | null>(null);
  const [sparklePositions, setSparklePositions] = useState<Array<{ id: string; x: number; y: number }>>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [showGrammarHint, setShowGrammarHint] = useState(false);
  const [hintedWordPositions, setHintedWordPositions] = useState<Map<string, number>>(new Map());
  const [equationSolutionRevealed, setEquationSolutionRevealed] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const sentenceAreaRef = useRef<HTMLDivElement>(null);
  const { playTrack, stopMusic } = useAudioManager();
  
  // Play forest music when difficulty is selected
  useEffect(() => {
    if (difficulty) {
      playTrack('forest');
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

  // Initialize when difficulty is selected
  useEffect(() => {
    if (difficulty) {
      const sentence = generateSentenceWithWordCount(difficulty);
      setCurrentSentence(sentence);
      setUnlockedWords([]);
      setEquationIndex(0);
      setSlotAssignments(new Map());
      setWordSlots(new Map());
      setSparklePositions([]);
      setDraggedWord(null);
      setDraggedOverSlot(null);
      setIsComplete(false);
      setTimeRemaining(TIME_LIMITS[difficulty]);
      setMistakeCount(0);
      setShowGrammarHint(false);
      setHintedWordPositions(new Map());
      setCurrentEquation(null);
      setEquationSolutionRevealed(false);
      setUserAnswer('');
      setUnlockedWordIds(new Set());
      
      // Create random unlock order for words
      if (sentence.words.length > 0) {
        const order = Array.from({ length: sentence.words.length }, (_, i) => i);
        // Shuffle array
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
        setWordUnlockOrder(order);
        
        // Generate first problem (mix of equations and functions)
        const useFunction = Math.random() < 0.5;
        setCurrentEquation(useFunction ? generateRationalFunction(difficulty) : generateRationalEquation(difficulty));
      }
    }
  }, [difficulty]);

  // Timer for total time limit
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
    // Wait for Continue button - don't auto-advance
  };

  const handleDifficultySelect = (selectedDifficulty: 'easy' | 'medium' | 'hard') => {
    setDifficulty(selectedDifficulty);
  };

  const handleEquationSubmit = () => {
    if (!currentEquation || !difficulty || !currentSentence) return;
    
    const isCorrect = validateAnswer(userAnswer, currentEquation.solution);

    if (isCorrect) {
      toast.success('Correct! A glowing leaf appears in the forest.');
      
      // Unlock next word in random order
      if (equationIndex < wordUnlockOrder.length) {
        const wordIndex = wordUnlockOrder[equationIndex];
        const word = currentSentence.words[wordIndex];
        
        // Assign to a random fixed slot
        const availableSlots = Array.from({ length: currentSentence.words.length }, (_, i) => i)
          .filter(slot => !slotAssignments.has(slot));
        
        if (availableSlots.length > 0) {
          const randomSlot = availableSlots[Math.floor(Math.random() * availableSlots.length)];
          
          const newUnlockedWord: UnlockedWord = {
            id: word.id,
            text: word.text,
            slotPosition: randomSlot, // Random slot position
            targetPosition: null, // Will be set when correctly placed
            isGlowing: true, // Start with glow effect
          };
          
          setUnlockedWords([...unlockedWords, newUnlockedWord]);
          setUnlockedWordIds(new Set([...unlockedWordIds, word.id]));
          setSlotAssignments(new Map(slotAssignments).set(randomSlot, word.id));
          setWordSlots(new Map(wordSlots).set(word.id, randomSlot));
          setEquationIndex(equationIndex + 1);
          
          // Remove glow after 2 seconds
          setTimeout(() => {
            setUnlockedWords(prev => prev.map(w => 
              w.id === word.id ? { ...w, isGlowing: false } : w
            ));
          }, 2000);
        }
        
        // Generate next problem (mix of equations and functions) if there are more words
        const nextIndex = equationIndex + 1;
        if (nextIndex < wordUnlockOrder.length) {
          setTimeout(() => {
            const useFunction = Math.random() < 0.5;
            setCurrentEquation(useFunction ? generateRationalFunction(difficulty) : generateRationalEquation(difficulty));
          }, 500);
        } else {
          setCurrentEquation(null);
          toast.info('All words unlocked! Arrange them to form the sentence.');
        }
      }
      
      setUserAnswer('');
    } else {
      toast.error('Incorrect! Try again.');
      setUserAnswer('');
    }
  };

  const handleBuyEquationSolution = () => {
    if (!currentEquation || !difficulty) return;
    if (equationSolutionRevealed) {
      toast.info('You already bought the full solution.');
      return;
    }
    if (gems < 5) {
      toast.error('Not enough gems! You need 5 gems for a full solution.');
      return;
    }
    if (onSpendGems(5)) {
      setEquationSolutionRevealed(true);
      toast.success('Full solution unlocked!');
    }
  };

  const handleDragStart = (wordId: string, allWordsUnlocked: boolean) => {
    if (!allWordsUnlocked) {
      toast.info('You must unlock all words by solving equations first!');
      return;
    }
    setDraggedWord(wordId);
  };

  const handleDragOver = (e: React.DragEvent, targetSlot: number) => {
    e.preventDefault();
    if (draggedWord) {
      setDraggedOverSlot(targetSlot);
    }
  };

  const handleDrop = (targetSlot: number) => {
    if (!draggedWord || !currentSentence) return;

    const sourceSlot = wordSlots.get(draggedWord);
    if (sourceSlot === undefined) return;

    const correctSentence = currentSentence.sentence.split(/\s+/).map(w => w.replace(/[.,!?]/g, ''));
    const word = currentSentence.words.find(w => w.id === draggedWord);
    const correctWord = correctSentence[targetSlot];

    // Check if this is the correct position
    if (word && word.text.toLowerCase() === correctWord.toLowerCase()) {
      // Correct placement - lock word in this position
      const newWordSlots = new Map(wordSlots);
      const newSlotAssignments = new Map(slotAssignments);
      const newUnlockedWords = unlockedWords.map(w => 
        w.id === draggedWord 
          ? { ...w, targetPosition: targetSlot, isGlowing: true }
          : w
      );

      // If there was a word in target slot, swap it
      const wordInTargetSlot = slotAssignments.get(targetSlot);
      if (wordInTargetSlot && wordInTargetSlot !== draggedWord) {
        newWordSlots.set(wordInTargetSlot, sourceSlot);
        newSlotAssignments.set(sourceSlot, wordInTargetSlot);
        newSlotAssignments.set(targetSlot, draggedWord);
        newUnlockedWords.forEach(w => {
          if (w.id === wordInTargetSlot && w.targetPosition === targetSlot) {
            w.targetPosition = null; // Reset if word was correctly placed
          }
        });
      } else {
        newSlotAssignments.set(targetSlot, draggedWord);
        if (wordInTargetSlot !== draggedWord) {
          newSlotAssignments.delete(sourceSlot);
        }
      }

      newWordSlots.set(draggedWord, targetSlot);
      setWordSlots(newWordSlots);
      setSlotAssignments(newSlotAssignments);
      setUnlockedWords(newUnlockedWords);
      
      // Remove glow after 1 second
      setTimeout(() => {
        setUnlockedWords(prev => prev.map(w => 
          w.id === draggedWord ? { ...w, isGlowing: false } : w
        ));
      }, 1000);

      toast.success(`${word.text} locked in place!`);
      
      // Check if sentence is complete - verify each slot has correct word
      setTimeout(() => {
        const allCorrect = correctSentence.every((correctWord, index) => {
          const wordIdAtSlot = newSlotAssignments.get(index);
          if (!wordIdAtSlot) return false;
          const wordAtSlot = newUnlockedWords.find(w => w.id === wordIdAtSlot);
          return wordAtSlot && wordAtSlot.text.toLowerCase() === correctWord.toLowerCase();
        });

        if (allCorrect && unlockedWordIds.size === currentSentence.words.length) {
          handleSentenceComplete();
        }
      }, 100);
    } else {
      // Incorrect placement - swap slots but show error
      const newWordSlots = new Map(wordSlots);
      const newSlotAssignments = new Map(slotAssignments);
      const wordInTargetSlot = slotAssignments.get(targetSlot);

      if (wordInTargetSlot && wordInTargetSlot !== draggedWord) {
        // Swap the words
        newWordSlots.set(draggedWord, targetSlot);
        newWordSlots.set(wordInTargetSlot, sourceSlot);
        newSlotAssignments.set(targetSlot, draggedWord);
        newSlotAssignments.set(sourceSlot, wordInTargetSlot);
      } else {
        newWordSlots.set(draggedWord, targetSlot);
        newSlotAssignments.set(targetSlot, draggedWord);
        if (wordInTargetSlot !== draggedWord) {
          newSlotAssignments.delete(sourceSlot);
        }
      }

      setWordSlots(newWordSlots);
      setSlotAssignments(newSlotAssignments);

      // Sparkle feedback
      const rect = sentenceAreaRef.current?.getBoundingClientRect();
      if (rect) {
        const sparkle = {
          id: `sparkle-${Date.now()}-${Math.random()}`,
          x: Math.random() * rect.width,
          y: Math.random() * rect.height,
        };
        setSparklePositions([...sparklePositions, sparkle]);
        setTimeout(() => {
          setSparklePositions(sparklePositions.filter(s => s.id !== sparkle.id));
        }, 1000);
      }

      const newMistakeCount = mistakeCount + 1;
      setMistakeCount(newMistakeCount);

      // Free grammar hint after 2 mistakes
      if (newMistakeCount >= 2 && !showGrammarHint) {
        setShowGrammarHint(true);
        toast.info('Free grammar hint unlocked after 2 mistakes!');
      }

      toast.error('Incorrect placement! Try a different position.');
    }

    setDraggedWord(null);
    setDraggedOverSlot(null);
  };

  const handleDragEnd = () => {
    setDraggedWord(null);
    setDraggedOverSlot(null);
  };

  const handleSentenceComplete = () => {
    toast.success('Sentence complete! The forest lights bloom with energy.');
    
    // Complete level after one sentence (as per spec)
    setIsComplete(true);
    // Wait for Continue button - don't auto-advance
  };

  const handleRevealPosition = (wordId: string) => {
    if (gems < 5) {
      toast.error('Not enough gems! You need 5 gems to reveal a word position.');
      return;
    }

    if (!currentSentence) return;
    
    const correctSentence = currentSentence.sentence.split(/\s+/).map(w => w.replace(/[.,!?]/g, ''));
    const word = currentSentence.words.find(w => w.id === wordId);
    if (!word) return;
    
    const correctPosition = correctSentence.findIndex(w => w.toLowerCase() === word.text.toLowerCase());
    
    if (correctPosition !== -1 && onSpendGems(5)) {
      setHintedWordPositions(new Map(hintedWordPositions).set(wordId, correctPosition));
      toast.success(`Word "${word.text}" should go in position ${correctPosition + 1}!`);
    }
  };

  const getGrammarHint = (): string => {
    if (!currentSentence) return '';
    
    // Simple grammar hints
    const words = currentSentence.sentence.split(/\s+/).map(w => w.replace(/[.,!?]/g, ''));
    if (words.length > 0) {
      // Check if it starts with capital letter
      const firstWord = words[0];
      const startsWithCapital = /^[A-Z]/.test(currentSentence.sentence);
      
      if (startsWithCapital) {
        return `The sentence starts with "${firstWord.charAt(0).toUpperCase() + firstWord.slice(1).toLowerCase()}"`;
      }
      
      // Common patterns
      if (words.some(w => w.toLowerCase() === 'math' || w.toLowerCase() === 'the')) {
        return 'The sentence likely starts with a subject noun.';
      }
      if (words.some(w => ['helps', 'teaches', 'shows'].includes(w.toLowerCase()))) {
        return 'Look for a verb in the middle of the sentence.';
      }
    }
    
    return 'Arrange words to form a complete, grammatically correct sentence.';
  };

  // Show difficulty selection first
  if (!difficulty) {
    return (
      <DifficultySelection
        onSelect={handleDifficultySelect}
        onBack={onBack}
        theme="forest"
        title="Algebraic Forest"
        icon={Trees}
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
    const correctlyPlaced = unlockedWords.filter(w => w.targetPosition !== null).length;
    const totalWords = currentSentence?.words.length || 1;
    const allWordsUnlocked = unlockedWordIds.size === totalWords;
    
    // Check if sentence is fully complete (all words correctly placed)
    const isSentenceComplete = currentSentence && allWordsUnlocked && correctlyPlaced === totalWords;
    
    const handleContinue = () => {
      if (isSentenceComplete) {
        // Full completion - award full gems
        onComplete(GEMS_AWARDED[difficulty!]);
      } else {
        // Time up or partial completion - award based on progress
        const progress = correctlyPlaced / totalWords;
        const gemsEarned = Math.floor(GEMS_AWARDED[difficulty!] * Math.max(0.3, progress));
        onComplete(gemsEarned);
      }
    };

    return (
      <div className="min-h-screen p-2 sm:p-3 md:p-4 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Forest Background Image */}
        <div 
          className="fixed inset-0 z-0"
          style={{
            backgroundImage: 'url(/forest-background.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          {/* Overlay for better text readability */}
          <div className="absolute inset-0 bg-black/30" />
        </div>
        {/* Completion particle effects */}
        <div className="absolute inset-0 pointer-events-none z-10">
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={`celebration-${i}`}
              className="absolute w-2 h-2 bg-green-400 rounded-full animate-ping"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
        </div>
        
        <div className="max-w-2xl w-full text-center relative z-20 mb-4 sm:mb-6 md:mb-8 px-2 sm:px-4">
          <Card className="p-4 sm:p-6 md:p-8 bg-card/90 backdrop-blur border-2 border-green-400/30">
            <div className="animate-fade-in space-y-4 sm:space-y-5 md:space-y-6">
              {/* GEMS Emblem Tree */}
              <div className="relative mx-auto w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 mb-4 sm:mb-5 md:mb-6">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl animate-pulse-glow">🌳</div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-gem animate-glow">GEMS</div>
                  </div>
                </div>
              </div>
              
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2 sm:mb-3 md:mb-4">
                The Forest GEMS Emblem Glows!
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-1 sm:mb-2">
                The ancient tree forms the GEMS emblem in glowing particles.
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground mb-4 sm:mb-5 md:mb-6">
                Forest lights brighten as the magical energy flows through you.
              </p>
              <div className="relative flex items-center justify-center gap-1 sm:gap-2 mb-3 sm:mb-4">
                <div className="text-xl sm:text-2xl md:text-3xl font-bold text-gem animate-glow flex items-center gap-1 sm:gap-2">
                  <img 
                    src="/gem.png" 
                    alt="Gem" 
                    className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 object-contain animate-bounce"
                  />
                  <span>+{GEMS_AWARDED[difficulty]} Gems</span>
                </div>
                {/* Floating gem particles */}
                {Array.from({ length: 5 }).map((_, i) => (
                  <img
                    key={`gem-particle-${i}`}
                    src="/gem.png"
                    alt=""
                    className="absolute w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 object-contain opacity-70 animate-ping"
                    style={{
                      animationDelay: `${i * 0.2}s`,
                      animationDuration: '1.5s',
                      left: `${40 + i * 5}%`,
                      top: `${-20 + Math.sin(i) * 10}%`,
                    }}
                  />
                ))}
              </div>
              <div className="flex items-center justify-center gap-1 sm:gap-2 text-green-400">
                <Leaf className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="text-xs sm:text-sm">Algebraic Forest Complete!</span>
                <Leaf className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </div>
          </Card>
        </div>

        {/* Continue Button - Center-bottom, prominent */}
        <div className="relative z-20 w-full max-w-md px-2 sm:px-4">
          <Button
            onClick={handleContinue}
            className="w-full bg-gradient-primary hover:shadow-gem text-base sm:text-lg md:text-xl py-4 sm:py-5 md:py-6 font-bold animate-pulse-glow relative overflow-hidden"
            size="lg"
          >
            {/* Sparkle effects */}
            <div className="absolute inset-0 pointer-events-none">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={`sparkle-${i}`}
                  className="absolute w-2 h-2 bg-green-300 rounded-full animate-ping"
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

  if (!currentSentence) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div 
          className="fixed inset-0 z-0"
          style={{
            backgroundImage: 'url(/forest-background.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <div className="absolute inset-0 bg-black/30" />
        </div>
        <div className="relative z-10 text-foreground">Loading...</div>
      </div>
    );
  }

  const correctSentence = currentSentence.sentence.split(/\s+/).map(w => w.replace(/[.,!?]/g, ''));
  const allWordsUnlocked = unlockedWordIds.size === currentSentence.words.length;
  
  // Ensure sentence slots are only enabled when all words are unlocked
  const canPlaceWords = allWordsUnlocked;

  return (
    <div className="min-h-screen p-2 sm:p-3 md:p-4 relative overflow-hidden">
      {/* Forest Background Image */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: 'url(/forest-background.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-black/25" />
      </div>
      
      {/* Forest background effects - animated trees, light rays, floating particles */}
      <div className="absolute inset-0 pointer-events-none z-5">
        {/* Light rays piercing through canopy */}
        <div className="absolute inset-0">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={`ray-${i}`}
              className="absolute w-1 bg-gradient-to-b from-yellow-200/20 via-transparent to-transparent animate-pulse"
              style={{
                left: `${20 + i * 20}%`,
                top: '0%',
                height: '100%',
                transform: `rotate(${-5 + i * 2}deg)`,
                animationDelay: `${i * 0.5}s`,
                animationDuration: '4s',
              }}
            />
          ))}
        </div>
        
        {/* Floating glowing particles */}
        {Array.from({ length: 15 }).map((_, i) => (
          <div
            key={`particle-${i}`}
            className="absolute w-1 h-1 bg-green-300 rounded-full animate-float opacity-60"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${4 + Math.random() * 2}s`,
            }}
          />
        ))}
        
        {/* Forest lights bloom as progress is made */}
        {unlockedWords.filter(w => w.targetPosition !== null).length > 0 && 
          Array.from({ length: unlockedWords.filter(w => w.targetPosition !== null).length * 2 }).map((_, i) => (
            <div
              key={`light-${i}`}
              className="absolute w-2 h-2 bg-green-400 rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
      </div>

      <div className="max-w-6xl mx-auto relative z-10 px-2 sm:px-3 md:px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4 mb-4 sm:mb-5 md:mb-6">
          <Button onClick={onBack} variant="outline" className="border-accent/30 text-xs sm:text-sm py-1.5 sm:py-2 px-3 sm:px-4">
            <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            Back to Hub
          </Button>
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4 w-full sm:w-auto justify-between sm:justify-end">
            <GemCounter gems={gems} />
            <div className={`flex items-center gap-1 sm:gap-2 bg-secondary/50 backdrop-blur px-2 sm:px-3 md:px-4 py-1 sm:py-1.5 md:py-2 rounded-full border border-accent/30 ${
              timeRemaining < 60000 ? 'border-red-400' : ''
            }`}>
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
              <span className={`font-mono text-sm sm:text-base md:text-lg font-bold ${
                timeRemaining < 60000 ? 'text-red-400 animate-pulse' : 'text-foreground'
              }`}>
                {formatTime(timeRemaining)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 md:gap-6">
          {/* Left: Equation Solving */}
          <Card className="p-3 sm:p-4 md:p-6 bg-card/80 backdrop-blur">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-3 sm:mb-4">Solve to Unlock Words</h2>
            
            {currentEquation ? (
              <>
                <div className="mb-4 sm:mb-5 md:mb-6 p-3 sm:p-4 bg-background/50 rounded-lg border-2 border-accent/30 overflow-x-auto">
                  <div className="text-xl sm:text-2xl md:text-3xl font-mono text-center text-foreground py-2 sm:py-3 md:py-4 break-all">
                    {currentEquation.equation}
                  </div>
                </div>

                {currentEquation.restrictions && currentEquation.restrictions.length > 0 && (
                  <div className="mb-3 sm:mb-4 p-2 sm:p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <p className="text-xs sm:text-sm text-yellow-200 break-words">
                      Restrictions: {currentEquation.restrictions.join(', ')}
                    </p>
                  </div>
                )}

                <div className="space-y-3 sm:space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-1 sm:mb-2">Your Answer</label>
                    <input
                      type="text"
                      inputMode="text"
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && userAnswer.trim()) {
                          handleEquationSubmit();
                        }
                      }}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-background border-2 border-accent/30 rounded-md text-foreground text-base sm:text-lg md:text-xl font-mono focus:border-accent focus:outline-none min-h-[44px]"
                      placeholder="Enter answer (e.g., x=1, x = 2, 3, 0.5, or 1/2)"
                      autoFocus
                    />
                  </div>

                  <Button 
                    onClick={handleEquationSubmit} 
                    className="w-full bg-gradient-primary hover:shadow-glow text-sm sm:text-base md:text-lg py-3 sm:py-4 min-h-[44px]" 
                    disabled={!userAnswer.trim()}
                  >
                    Submit & Unlock Word
                  </Button>
                  
                  {/* Buy Solution for Equation */}
                  <div className="border-t pt-3 sm:pt-4 space-y-2">
                    <Button
                      onClick={handleBuyEquationSolution}
                      variant="outline"
                      className="w-full border-accent/30 hover:bg-accent/10 text-xs sm:text-sm py-2 sm:py-3 min-h-[44px]"
                      disabled={equationSolutionRevealed || gems < 5}
                    >
                      Buy Full Solution (5 gems)
                    </Button>

                    {equationSolutionRevealed && (
                      <div className="space-y-2">
                        {currentEquation?.hints && currentEquation.hints.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs sm:text-sm font-semibold text-accent">Step-by-step hints:</p>
                            {currentEquation.hints.map((hint, idx) => (
                              <div key={idx} className="p-2 sm:p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg animate-fade-in">
                                <p className="text-xs sm:text-sm text-blue-200 break-words">
                                  <span className="font-semibold">Step {idx + 1}:</span> {hint}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="p-2 sm:p-3 bg-green-500/10 border border-green-500/30 rounded-lg animate-fade-in">
                          <p className="text-xs sm:text-sm text-green-200 break-words">
                            <span className="font-semibold">Answer:</span> x = {currentEquation?.solution}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 sm:mt-4 text-center text-xs sm:text-sm text-muted-foreground space-y-1">
                  <p>Equation {equationIndex + 1} / {currentSentence.words.length}</p>
                  <p className="text-xs">Solving equations unlocks words in random order</p>
                  {!allWordsUnlocked && (
                    <p className="text-accent text-xs font-semibold">
                      {currentSentence.words.length - unlockedWordIds.size} word{currentSentence.words.length - unlockedWordIds.size !== 1 ? 's' : ''} remaining
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-6 sm:py-8">
                <p className="text-sm sm:text-base md:text-lg text-muted-foreground">
                  All words unlocked! Arrange them below.
                </p>
              </div>
            )}
          </Card>

          {/* Right: Sentence Building */}
          <Card className="p-3 sm:p-4 md:p-6 bg-card/80 backdrop-blur">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-3 md:mb-4">Build the Sentence</h2>
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
              Drag and drop words to arrange them in the correct sentence order.
            </p>
            
            {/* Fixed Word Slots - Horizontal Layout */}
            <div 
              ref={sentenceAreaRef}
              className={`mb-4 sm:mb-5 md:mb-6 p-3 sm:p-4 bg-background/30 rounded-lg border-2 min-h-[100px] sm:min-h-[120px] md:min-h-[140px] flex flex-wrap gap-2 sm:gap-3 items-center justify-center relative ${
                canPlaceWords 
                  ? 'border-accent/30' 
                  : 'border-muted/50 opacity-50'
              }`}
            >
              {/* Sparkle effects for incorrect placements */}
              {sparklePositions.map((sparkle) => (
                <div
                  key={sparkle.id}
                  className="absolute pointer-events-none animate-ping"
                  style={{ left: `${sparkle.x}px`, top: `${sparkle.y}px` }}
                >
                  <Sparkles className="w-6 h-6 text-yellow-400" />
                </div>
              ))}

              {/* Render words in their fixed slots */}
              {Array.from({ length: currentSentence.words.length }).map((_, slotIndex) => {
                const wordId = slotAssignments.get(slotIndex);
                const word = wordId ? unlockedWords.find(w => w.id === wordId) : null;
                const correctWord = correctSentence[slotIndex];
                const isCorrect = word && word.text.toLowerCase() === correctWord.toLowerCase();

                return (
                  <div
                    key={slotIndex}
                    draggable={canPlaceWords && !!word}
                    onDragStart={(e) => {
                      if (word && canPlaceWords) {
                        handleDragStart(word.id, allWordsUnlocked);
                        e.dataTransfer.effectAllowed = 'move';
                      }
                    }}
                    onDragOver={(e) => {
                      if (canPlaceWords) {
                        handleDragOver(e, slotIndex);
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (canPlaceWords && draggedWord) {
                        handleDrop(slotIndex);
                      }
                    }}
                    onDragEnd={handleDragEnd}
                    className={`
                      px-3 py-2 sm:px-4 sm:py-2.5 md:px-5 md:py-3 rounded-lg border-2 transition-all select-none min-h-[44px] min-w-[60px] sm:min-w-[80px]
                      ${word
                        ? isCorrect
                          ? 'bg-green-500/30 border-green-400 text-green-200 shadow-glow cursor-move'
                          : draggedWord === word.id
                            ? 'opacity-50 cursor-grabbing'
                            : draggedOverSlot === slotIndex
                              ? 'bg-accent/20 border-accent border-2 cursor-grabbing'
                              : 'bg-card border-border text-foreground cursor-grab hover:border-accent/50'
                        : canPlaceWords
                          ? 'bg-muted/30 border-dashed border-muted cursor-default'
                          : 'bg-muted/20 border-dashed border-muted/50 cursor-not-allowed opacity-50'
                      }
                      ${word?.isGlowing ? 'animate-pulse-glow' : ''}
                      ${hintedWordPositions.has(word?.id || '') ? 'ring-2 ring-blue-400' : ''}
                    `}
                    title={word 
                      ? (hintedWordPositions.has(word.id) 
                          ? `Should go in position ${hintedWordPositions.get(word.id)! + 1} - Drag to reorder` 
                          : 'Drag to reorder words')
                      : `Slot ${slotIndex + 1}`
                    }
                  >
                    {word ? (
                      <div className="flex items-center gap-1 sm:gap-2">
                        <span className="font-medium text-xs sm:text-sm md:text-base break-words">{word.text}</span>
                        {hintedWordPositions.has(word.id) && (
                          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-400 rounded-full animate-pulse flex-shrink-0" />
                        )}
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-xs sm:text-sm">_</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Hint Section */}
            <div className="mb-3 sm:mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4">
              <div className="text-xs sm:text-sm text-muted-foreground">
                {unlockedWords.length > 0 && (
                  <p className="break-words">Words appear in random positions. Drag to reorder them correctly.</p>
                )}
              </div>
              {unlockedWords.length > 0 && (
                <Button
                  onClick={() => {
                    const firstWord = unlockedWords[0];
                    if (firstWord) handleRevealPosition(firstWord.id);
                  }}
                  variant="outline"
                  size="sm"
                  className="border-accent/30 text-xs sm:text-sm min-h-[44px] w-full sm:w-auto"
                >
                  <Lightbulb className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  Reveal Position (5 gems)
                </Button>
              )}
            </div>

            {/* Grammar Hint */}
            {showGrammarHint && (
              <div className="mb-3 sm:mb-4 p-2 sm:p-3 md:p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg animate-fade-in">
                <p className="text-xs sm:text-sm text-blue-200 break-words">
                  <strong>Grammar Hint:</strong> {getGrammarHint()}
                </p>
              </div>
            )}

            {/* Progress */}
            <div className="mt-3 sm:mt-4 text-center text-xs sm:text-sm text-muted-foreground space-y-1">
              <p>Words unlocked: {unlockedWords.length} / {currentSentence.words.length}</p>
              <p>Words correctly placed: {unlockedWords.filter(w => w.targetPosition !== null).length} / {currentSentence.words.length}</p>
              <div className="mt-2 pt-2 border-t border-muted/30">
                <div className="w-full bg-muted/30 rounded-full h-1.5 sm:h-2">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-emerald-500 h-1.5 sm:h-2 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${(unlockedWords.filter(w => w.targetPosition !== null).length / currentSentence.words.length) * 100}%` 
                    }}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
