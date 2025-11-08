import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Lightbulb, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { generateRationalEquation } from '@/lib/puzzleGenerator';
import { generateRationalFunction } from '@/lib/practiceGenerator';
import { Puzzle } from '@/types/game';
import { PracticeConfig } from './PracticeMenu';
import { toast } from 'sonner';
import { validateAnswer } from '@/lib/answerValidator';

interface PracticeSessionProps {
  config: PracticeConfig;
  onBack: () => void;
  onComplete: (results: PracticeResults) => void;
}

export interface PracticeResults {
  totalQuestions: number;
  correct: number;
  incorrect: number;
  averageTime: number;
  questionTimes: number[];
}

const MOTIVATIONAL_MESSAGES = [
  'Every mistake brings you closer to mastery.',
  'Logic is sharpened with repetition.',
  'Each problem solved strengthens your understanding.',
  'Persistence is the key to mathematical mastery.',
  'Your dedication to practice is building excellence.',
];

const TIME_LIMITS = {
  easy: 12 * 60 * 1000, // 12 minutes
  medium: 10 * 60 * 1000, // 10 minutes
  hard: 7 * 60 * 1000, // 7 minutes
};

export const PracticeSession = ({ config, onBack, onComplete }: PracticeSessionProps) => {
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [results, setResults] = useState({
    correct: 0,
    incorrect: 0,
    questionTimes: [] as number[],
  });
  const [timeRemaining, setTimeRemaining] = useState(config.timerEnabled ? TIME_LIMITS[config.difficulty] : 0);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [showNext, setShowNext] = useState(false);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize puzzles
  useEffect(() => {
    const generatePuzzles = () => {
      const newPuzzles: Puzzle[] = [];
      for (let i = 0; i < config.questionCount; i++) {
        let puzzle: Puzzle;
        if (config.topic === 'equations') {
          puzzle = generateRationalEquation(config.difficulty);
        } else if (config.topic === 'functions') {
          puzzle = generateRationalFunction(config.difficulty);
        } else {
          // Mixed: alternate between equations and functions
          puzzle = i % 2 === 0 
            ? generateRationalEquation(config.difficulty)
            : generateRationalFunction(config.difficulty);
        }
        newPuzzles.push(puzzle);
      }
      setPuzzles(newPuzzles);
      setQuestionStartTime(Date.now());
    };

    generatePuzzles();
  }, [config]);

  // Timer
  useEffect(() => {
    if (config.timerEnabled && puzzles.length > 0 && currentIndex < puzzles.length) {
      setTimeRemaining(TIME_LIMITS[config.difficulty]);

      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1000) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            handleTimeUp();
            return 0;
          }
          return prev - 1000;
        });
      }, 1000);

      timerRef.current = setTimeout(() => {
        handleTimeUp();
      }, TIME_LIMITS[config.difficulty]);

      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }
  }, [config.timerEnabled, puzzles.length, currentIndex]);

  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleTimeUp = () => {
    // Complete session with current results
    const avgTime = results.questionTimes.length > 0
      ? results.questionTimes.reduce((a, b) => a + b, 0) / results.questionTimes.length
      : 0;
    
    onComplete({
      totalQuestions: config.questionCount,
      correct: results.correct,
      incorrect: results.incorrect,
      averageTime: avgTime,
      questionTimes: results.questionTimes,
    });
  };

  const handleSubmit = () => {
    if (!currentPuzzle) return;

    const correct = validateAnswer(userAnswer, currentPuzzle.solution);
    const timeSpent = Date.now() - questionStartTime;

    setIsCorrect(correct);
    setShowExplanation(true);

    if (correct) {
      toast.success('Correct! ✨', { duration: 2000 });
      setResults(prev => ({
        ...prev,
        correct: prev.correct + 1,
        questionTimes: [...prev.questionTimes, timeSpent],
      }));
      setShowNext(true);
    } else {
      toast.error('Incorrect. Try again!', { duration: 2000 });
      setResults(prev => ({
        ...prev,
        incorrect: prev.incorrect + 1,
        questionTimes: [...prev.questionTimes, timeSpent],
      }));
      // Allow retry - don't show Next button yet, allow them to try again
      setShowNext(false);
      // Reset answer field after a brief delay to allow retry
      setTimeout(() => {
        setUserAnswer('');
        setIsCorrect(null);
        setShowExplanation(false);
      }, 2000);
    }

    // Show motivational message every 3 questions
    if ((currentIndex + 1) % 3 === 0 && correct) {
      const message = MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
      setTimeout(() => {
        toast.info(message, { duration: 3000 });
      }, 1000);
    }
  };

  const handleNext = () => {
    if (currentIndex < puzzles.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setUserAnswer('');
      setIsCorrect(null);
      setShowExplanation(false);
      setShowNext(false);
      setHintIndex(0);
      setQuestionStartTime(Date.now());
    } else {
      // Session complete
      const avgTime = results.questionTimes.length > 0
        ? results.questionTimes.reduce((a, b) => a + b, 0) / results.questionTimes.length
        : 0;
      
      onComplete({
        totalQuestions: config.questionCount,
        correct: results.correct,
        incorrect: results.incorrect,
        averageTime: avgTime,
        questionTimes: results.questionTimes,
      });
    }
  };

  const handleShowHint = () => {
    if (currentPuzzle && hintIndex < currentPuzzle.hints.length) {
      setHintIndex(hintIndex + 1);
    }
  };

  const currentPuzzle = puzzles[currentIndex];

  if (!currentPuzzle) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-foreground">Loading practice session...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 relative overflow-hidden">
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

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <Button onClick={onBack} variant="outline" className="border-accent/30">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Exit Practice
          </Button>
          <div className="flex items-center gap-4">
            {config.timerEnabled && (
              <div className="flex items-center gap-2 bg-secondary/50 backdrop-blur px-4 py-2 rounded-full border border-accent/30">
                <Clock className="w-5 h-5 text-accent" />
                <span className={`font-mono text-lg font-bold ${
                  timeRemaining < 30000 ? 'text-red-400 animate-pulse' : 'text-foreground'
                }`}>
                  {formatTime(timeRemaining)}
                </span>
              </div>
            )}
            <div className="bg-secondary/50 backdrop-blur px-4 py-2 rounded-full border border-accent/30">
              <span className="text-foreground font-semibold">
                Question {currentIndex + 1} / {config.questionCount}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="w-full bg-secondary/30 rounded-full h-3">
            <div
              className="bg-gradient-primary h-3 rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / config.questionCount) * 100}%` }}
            />
          </div>
        </div>

        {/* Main Content */}
        <Card className="p-8 bg-card/90 backdrop-blur border-2 border-accent/30">
          {/* Equation Display */}
          <div className={`mb-6 p-6 bg-background/50 rounded-lg border-2 transition-all duration-300 ${
            isCorrect === true ? 'border-green-400 shadow-glow' :
            isCorrect === false ? 'border-red-400' :
            'border-accent/30'
          }`}>
            <div className="text-4xl font-mono text-center text-foreground py-4">
              {currentPuzzle.equation}
            </div>
            {isCorrect !== null && (
              <div className="mt-4 text-center">
                {isCorrect ? (
                  <div className="flex items-center justify-center gap-2 text-green-400 text-xl">
                    <CheckCircle2 className="w-6 h-6" />
                    <span>Correct! The answer is {currentPuzzle.solution}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2 text-red-400 text-xl">
                    <XCircle className="w-6 h-6" />
                    <span>Incorrect. The correct answer is {currentPuzzle.solution}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Restrictions */}
          {currentPuzzle.restrictions && currentPuzzle.restrictions.length > 0 && (
            <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <p className="text-sm font-semibold text-yellow-200 mb-2">⚠️ Restrictions:</p>
              <p className="text-sm text-yellow-100">
                {currentPuzzle.restrictions.join(', ')}
              </p>
            </div>
          )}

          {/* Answer Input */}
          {!showNext && (
            <div className="mb-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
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
                  className="w-full px-4 py-3 bg-background border-2 border-accent/30 rounded-md text-foreground text-xl font-mono focus:border-accent focus:outline-none"
                  placeholder="Enter answer (e.g., x=1, x = 2, 3, 0.5, or 1/2)"
                  autoFocus
                  disabled={showNext}
                />
              </div>

              <Button 
                onClick={handleSubmit} 
                className="w-full bg-gradient-primary hover:shadow-glow text-lg py-6" 
                disabled={!userAnswer.trim() || showNext}
                size="lg"
              >
                Submit Answer
              </Button>
            </div>
          )}

          {/* Explanation */}
          {showExplanation && isCorrect && (
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg animate-fade-in">
              <p className="text-sm font-semibold text-green-200 mb-2">✨ Explanation:</p>
              <p className="text-sm text-green-100">
                Great work! You solved this problem correctly. Keep practicing to master these concepts!
              </p>
            </div>
          )}

          {/* Hints */}
          <div className="space-y-3 border-t pt-4">
            <Button
              onClick={handleShowHint}
              variant="outline"
              className="w-full border-accent/30 hover:bg-accent/10"
              disabled={hintIndex >= currentPuzzle.hints.length}
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              Show Hint ({hintIndex} / {currentPuzzle.hints.length} used)
            </Button>

            {hintIndex > 0 && (
              <div className="space-y-2">
                {currentPuzzle.hints.slice(0, hintIndex).map((hint, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg animate-fade-in"
                  >
                    <p className="text-sm text-blue-200">
                      <span className="font-semibold">Step {idx + 1}:</span> {hint}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Next Button - Only show when correct or if user wants to skip */}
          {showNext && (
            <Button
              onClick={handleNext}
              className="w-full bg-gradient-primary hover:shadow-glow text-lg py-6 mt-6"
              size="lg"
            >
              {currentIndex < puzzles.length - 1 ? 'Next Problem' : 'Complete Session'}
            </Button>
          )}
          
          {/* Skip/Continue Button when incorrect - allows moving on even if wrong */}
          {!showNext && isCorrect === false && (
            <Button
              onClick={handleNext}
              variant="outline"
              className="w-full border-accent/30 hover:bg-accent/10 text-lg py-6 mt-6"
              size="lg"
            >
              Continue to Next Problem
            </Button>
          )}
        </Card>

        {/* Stats */}
        <Card className="mt-6 p-4 bg-card/50 backdrop-blur">
          <div className="flex justify-around text-center">
            <div>
              <p className="text-sm text-muted-foreground">Correct</p>
              <p className="text-2xl font-bold text-green-400">{results.correct}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Incorrect</p>
              <p className="text-2xl font-bold text-red-400">{results.incorrect}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Accuracy</p>
              <p className="text-2xl font-bold text-foreground">
                {results.correct + results.incorrect > 0
                  ? Math.round((results.correct / (results.correct + results.incorrect)) * 100)
                  : 0}%
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

