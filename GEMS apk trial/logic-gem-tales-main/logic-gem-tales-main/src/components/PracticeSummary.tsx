import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trophy, TrendingUp, Clock, Target, ArrowLeft } from 'lucide-react';
import { PracticeResults } from './PracticeSession';

interface PracticeSummaryProps {
  results: PracticeResults;
  onBack: () => void;
  onPracticeAgain: () => void;
}

export const PracticeSummary = ({ results, onBack, onPracticeAgain }: PracticeSummaryProps) => {
  const accuracy = results.totalQuestions > 0
    ? Math.round((results.correct / results.totalQuestions) * 100)
    : 0;

  const getEncouragement = () => {
    if (accuracy >= 90) {
      return {
        message: 'Outstanding! You\'re a master of rational functions!',
        icon: '🏆',
        color: 'text-yellow-400',
      };
    } else if (accuracy >= 70) {
      return {
        message: 'Great job! You\'re making excellent progress!',
        icon: '⭐',
        color: 'text-green-400',
      };
    } else if (accuracy >= 50) {
      return {
        message: 'Good effort! Keep practicing to improve!',
        icon: '📚',
        color: 'text-blue-400',
      };
    } else {
      return {
        message: 'Keep going! Every practice session makes you stronger!',
        icon: '💪',
        color: 'text-purple-400',
      };
    }
  };

  const encouragement = getEncouragement();
  const avgTimeSeconds = Math.round(results.averageTime / 1000);

  return (
    <div className="min-h-screen p-4 relative overflow-hidden animate-fade-in">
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

      <div className="max-w-3xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button onClick={onBack} variant="outline" className="border-accent/30">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
          <h1 className="text-4xl font-bold text-foreground animate-float flex items-center gap-3">
            <Trophy className="w-8 h-8" />
            Practice Session Complete
          </h1>
        </div>

        {/* Summary Card */}
        <Card className="p-8 bg-card/90 backdrop-blur border-2 border-accent/30 mb-6">
          <div className="space-y-6">
            {/* Encouragement */}
            <div className="text-center">
              <div className="text-6xl mb-4">{encouragement.icon}</div>
              <h2 className={`text-3xl font-bold mb-2 ${encouragement.color}`}>
                {encouragement.message}
              </h2>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-background/50 rounded-lg">
                <Target className="w-8 h-8 mx-auto mb-2 text-accent" />
                <p className="text-sm text-muted-foreground">Total Questions</p>
                <p className="text-3xl font-bold text-foreground">{results.totalQuestions}</p>
              </div>

              <div className="text-center p-4 bg-background/50 rounded-lg">
                <div className="w-8 h-8 mx-auto mb-2 flex items-center justify-center">
                  <span className="text-2xl">✅</span>
                </div>
                <p className="text-sm text-muted-foreground">Correct</p>
                <p className="text-3xl font-bold text-green-400">{results.correct}</p>
              </div>

              <div className="text-center p-4 bg-background/50 rounded-lg">
                <div className="w-8 h-8 mx-auto mb-2 flex items-center justify-center">
                  <span className="text-2xl">❌</span>
                </div>
                <p className="text-sm text-muted-foreground">Incorrect</p>
                <p className="text-3xl font-bold text-red-400">{results.incorrect}</p>
              </div>

              <div className="text-center p-4 bg-background/50 rounded-lg">
                <TrendingUp className="w-8 h-8 mx-auto mb-2 text-blue-400" />
                <p className="text-sm text-muted-foreground">Accuracy</p>
                <p className="text-3xl font-bold text-blue-400">{accuracy}%</p>
              </div>
            </div>

            {/* Average Time */}
            {results.questionTimes.length > 0 && (
              <div className="text-center p-4 bg-background/50 rounded-lg">
                <Clock className="w-8 h-8 mx-auto mb-2 text-purple-400" />
                <p className="text-sm text-muted-foreground">Average Solving Time</p>
                <p className="text-2xl font-bold text-purple-400">
                  {avgTimeSeconds} {avgTimeSeconds === 1 ? 'second' : 'seconds'}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4 mt-8">
              <Button
                onClick={onPracticeAgain}
                className="flex-1 bg-gradient-primary hover:shadow-glow text-lg py-6"
                size="lg"
              >
                Practice Again
              </Button>
              <Button
                onClick={onBack}
                variant="outline"
                className="flex-1 border-accent/30 hover:bg-accent/10 text-lg py-6"
                size="lg"
              >
                Back to Home
              </Button>
            </div>
          </div>
        </Card>

        {/* Floating gem particles for celebration */}
        <div className="fixed inset-0 pointer-events-none z-0">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={`particle-${i}`}
              className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-ping opacity-70"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.1}s`,
                animationDuration: `${1 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

