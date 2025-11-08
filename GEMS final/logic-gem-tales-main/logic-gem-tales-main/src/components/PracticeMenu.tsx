import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, BookOpen, Clock, Target } from 'lucide-react';

interface PracticeMenuProps {
  onBack: () => void;
  onStart: (config: PracticeConfig) => void;
}

export interface PracticeConfig {
  topic: 'equations' | 'functions' | 'mixed';
  difficulty: 'easy' | 'medium' | 'hard';
  timerEnabled: boolean;
  questionCount: number;
}

export const PracticeMenu = ({ onBack, onStart }: PracticeMenuProps) => {
  const [topic, setTopic] = useState<'equations' | 'functions' | 'mixed'>('mixed');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [questionCount, setQuestionCount] = useState(10);

  const handleStart = () => {
    onStart({
      topic,
      difficulty,
      timerEnabled,
      questionCount,
    });
  };

  return (
    <div className="min-h-screen p-2 sm:p-3 md:p-4 relative overflow-hidden animate-fade-in">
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

      <div className="max-w-4xl mx-auto relative z-10 px-2 sm:px-3 md:px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 mb-4 sm:mb-6 md:mb-8">
          <Button onClick={onBack} variant="outline" className="border-accent/30 text-xs sm:text-sm py-1.5 sm:py-2 px-3 sm:px-4">
            <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
            Back
          </Button>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground animate-float flex items-center gap-2 sm:gap-3">
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8" />
            Practice Mode
          </h1>
        </div>

        <Card className="p-3 sm:p-4 md:p-6 lg:p-8 bg-card/90 backdrop-blur border-2 border-accent/30">
          <div className="space-y-4 sm:space-y-6 md:space-y-8">
            {/* Topic Selection */}
            <div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-3 md:mb-4 flex items-center gap-1 sm:gap-2">
                <Target className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
                Topic Selection
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
                {(['equations', 'functions', 'mixed'] as const).map((t) => (
                  <Button
                    key={t}
                    onClick={() => setTopic(t)}
                    variant={topic === t ? 'default' : 'outline'}
                    className={`h-auto min-h-[44px] py-2 sm:py-3 text-xs sm:text-sm md:text-base lg:text-lg break-words ${
                      topic === t 
                        ? 'bg-gradient-primary shadow-glow' 
                        : 'border-accent/30 hover:bg-accent/10'
                    }`}
                  >
                    <span className="break-words px-1">
                      {t === 'equations' ? 'Rational Equations' : t === 'functions' ? 'Rational Functions' : 'Mixed'}
                    </span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Difficulty Selection */}
            <div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-3 md:mb-4">Difficulty</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
                {(['easy', 'medium', 'hard'] as const).map((d) => (
                  <Button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    variant={difficulty === d ? 'default' : 'outline'}
                    className={`h-auto min-h-[44px] py-2 sm:py-3 text-xs sm:text-sm md:text-base lg:text-lg capitalize ${
                      difficulty === d 
                        ? 'bg-gradient-primary shadow-glow' 
                        : 'border-accent/30 hover:bg-accent/10'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-0.5 sm:gap-1">
                      <span className="font-semibold">{d}</span>
                      <span className="text-[10px] sm:text-xs mt-0 sm:mt-1 opacity-80 text-center px-1 break-words leading-tight">
                        {d === 'easy' ? 'Simple equations' :
                         d === 'medium' ? 'Moderate complexity' :
                         'Advanced multi-step'}
                      </span>
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            {/* Timer Option */}
            <div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-3 md:mb-4 flex items-center gap-1 sm:gap-2">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
                Timer
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 md:gap-4">
                <Button
                  onClick={() => setTimerEnabled(true)}
                  variant={timerEnabled ? 'default' : 'outline'}
                  className={`h-auto min-h-[44px] py-2 sm:py-3 text-xs sm:text-sm md:text-base lg:text-lg ${
                    timerEnabled 
                      ? 'bg-gradient-primary shadow-glow' 
                      : 'border-accent/30 hover:bg-accent/10'
                  }`}
                >
                  <div className="flex flex-col items-center gap-0.5 sm:gap-1">
                    <span>Timer On</span>
                    <span className="text-[10px] sm:text-xs mt-0 sm:mt-1 opacity-80">
                      {difficulty === 'easy' ? '12 min' : difficulty === 'medium' ? '10 min' : '7 min'}
                    </span>
                  </div>
                </Button>
                <Button
                  onClick={() => setTimerEnabled(false)}
                  variant={!timerEnabled ? 'default' : 'outline'}
                  className={`h-auto min-h-[44px] py-2 sm:py-3 text-xs sm:text-sm md:text-base lg:text-lg ${
                    !timerEnabled 
                      ? 'bg-gradient-primary shadow-glow' 
                      : 'border-accent/30 hover:bg-accent/10'
                  }`}
                >
                  <div className="flex flex-col items-center gap-0.5 sm:gap-1">
                    <span>Timer Off</span>
                    <span className="text-[10px] sm:text-xs mt-0 sm:mt-1 opacity-80">
                      Untimed practice
                    </span>
                  </div>
                </Button>
              </div>
            </div>

            {/* Number of Questions */}
            <div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-3 md:mb-4">Number of Questions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
                {[5, 10, 20].map((count) => (
                  <Button
                    key={count}
                    onClick={() => setQuestionCount(count)}
                    variant={questionCount === count ? 'default' : 'outline'}
                    className={`h-auto min-h-[44px] py-2 sm:py-3 text-sm sm:text-base md:text-lg lg:text-xl ${
                      questionCount === count 
                        ? 'bg-gradient-primary shadow-glow' 
                        : 'border-accent/30 hover:bg-accent/10'
                    }`}
                  >
                    {count} Questions
                  </Button>
                ))}
              </div>
            </div>

            {/* Start Button */}
            <Button
              onClick={handleStart}
              className="w-full bg-gradient-primary hover:shadow-glow text-sm sm:text-base md:text-lg lg:text-xl py-3 sm:py-4 md:py-5 lg:py-6 font-bold mt-4 sm:mt-6 md:mt-8 min-h-[44px]"
              size="lg"
            >
              Start Practice Session
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

