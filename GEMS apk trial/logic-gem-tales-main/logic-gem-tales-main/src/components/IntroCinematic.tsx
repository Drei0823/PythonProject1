import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

interface IntroCinematicProps {
  onComplete: () => void;
}

const storySegments = [
  {
    text: "It was just another ordinary day… until the sky cracked open.\nPortals began to shimmer — gateways to realms built not of magic, but of logic.",
  },
  {
    text: "Pulled into a world beyond their own, the learners awaken inside GEMS —\na fragmented universe where chaos reigns, and only the power of reason can restore balance.",
  },
  {
    text: "Each portal reveals a new dimension — ancient dungeons, mechanical kingdoms,\nfloating temples of equations — each hiding puzzles that test the mind and awaken the spirit.\nWith every solution, a Gem of Wisdom is earned… and a new world is unlocked.",
  },
  {
    text: "But beware — not every path leads to freedom.\nTo escape, one must master the essence of rational functions and equations…\nor be lost forever in the labyrinth of logic.\n\nThe portals have opened.\nWelcome… to GEMS.",
  },
];

export const IntroCinematic = ({ onComplete }: IntroCinematicProps) => {
  const [currentSegment, setCurrentSegment] = useState(0);
  const [isTextVisible, setIsTextVisible] = useState(false);
  const isLastSegment = currentSegment === storySegments.length - 1;

  // Fade in text when segment changes
  useEffect(() => {
    setIsTextVisible(false);
    const timer = setTimeout(() => {
      setIsTextVisible(true);
    }, 300);
    return () => clearTimeout(timer);
  }, [currentSegment]);

  const handleNext = () => {
    if (isLastSegment) {
      onComplete();
    } else {
      setCurrentSegment((prev) => prev + 1);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/intro-background.jpg)' }}
      />
      {/* Dark overlay for better text readability */}
      <div className="absolute inset-0 bg-black/60" />
      
      {/* Skip Button - Always visible, top-right */}
      <Button
        onClick={handleSkip}
        variant="outline"
        className="absolute top-4 right-4 md:top-6 md:right-6 z-50 bg-background/80 backdrop-blur border-2 border-accent/30 hover:bg-accent/10 hover:border-accent/50 text-foreground font-semibold px-4 py-2 md:px-6 md:py-3 text-sm md:text-base"
        size="lg"
      >
        Skip
      </Button>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 md:p-8">
        <div className="max-w-4xl mx-auto text-center space-y-8 md:space-y-12">
          {/* Title */}
          <motion.h1
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-8 md:mb-12"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            Welcome to GEMS
          </motion.h1>

          {/* Story Text */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSegment}
              className="min-h-[120px] md:min-h-[200px] flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: isTextVisible ? 1 : 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-lg md:text-xl lg:text-2xl font-medium text-foreground leading-relaxed whitespace-pre-line max-w-3xl mx-auto">
                {storySegments[currentSegment].text}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Next/Begin Journey Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isTextVisible ? 1 : 0, y: isTextVisible ? 0 : 20 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="pt-4 md:pt-8"
          >
            <Button
              onClick={handleNext}
              size="lg"
              className="bg-gradient-primary hover:shadow-glow text-white text-base md:text-lg px-6 md:px-8 py-3 md:py-4 font-bold transition-all duration-300 min-w-[200px] md:min-w-[250px]"
            >
              {isLastSegment ? (
                <>
                  Begin Journey
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </motion.div>

          {/* Progress Dots */}
          <div className="flex justify-center gap-2 md:gap-3 pt-4">
            {storySegments.map((_, index) => (
              <motion.div
                key={index}
                className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-colors duration-300 ${
                  index <= currentSegment
                    ? 'bg-accent'
                    : 'bg-gray-600/50'
                }`}
                animate={{
                  scale: index === currentSegment ? 1.3 : 1,
                }}
                transition={{ duration: 0.3 }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
