import { useEffect, useState } from 'react';

interface CodeLockProps {
  codeDigits: (number | null)[];
  totalDigits: number;
  onDigitError?: (digitIndex: number) => void;
  isComplete: boolean;
}

export const CodeLock = ({
  codeDigits,
  totalDigits,
  onDigitError,
  isComplete,
}: CodeLockProps) => {
  const [digitStates, setDigitStates] = useState<Array<{
    value: number | null;
    isFilled: boolean;
    isShaking: boolean;
    isGlowing: boolean;
  }>>(
    Array(totalDigits).fill(null).map(() => ({
      value: null,
      isFilled: false,
      isShaking: false,
      isGlowing: false,
    }))
  );

  useEffect(() => {
    setDigitStates((prev) =>
      prev.map((state, index) => {
        const newValue = codeDigits[index];
        const wasFilled = state.isFilled;
        const isNowFilled = newValue !== null;
        
        return {
          value: newValue,
          isFilled: isNowFilled,
          isShaking: false,
          isGlowing: isNowFilled && !wasFilled, // Glow when first filled
        };
      })
    );

    // Reset glow after animation
    const timer = setTimeout(() => {
      setDigitStates((prev) =>
        prev.map((state) => ({ ...state, isGlowing: false }))
      );
    }, 1000);

    return () => clearTimeout(timer);
  }, [codeDigits, totalDigits]);

  const handleDigitClick = (index: number) => {
    if (!digitStates[index].isFilled && onDigitError) {
      setDigitStates((prev) =>
        prev.map((s, i) => (i === index ? { ...s, isShaking: true } : s))
      );
      onDigitError(index);
      setTimeout(() => {
        setDigitStates((prev) =>
          prev.map((s, i) => (i === index ? { ...s, isShaking: false } : s))
        );
      }, 600);
    }
  };

  return (
    <>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        @keyframes glow-pulse {
          0%, 100% { 
            box-shadow: 0 0 0px rgba(34, 197, 94, 0);
            border-color: rgba(34, 197, 94, 0.5);
          }
          50% { 
            box-shadow: 0 0 20px rgba(34, 197, 94, 0.8);
            border-color: rgba(34, 197, 94, 1);
          }
        }
        @keyframes digit-fill {
          0% { 
            transform: scale(0.8);
            opacity: 0.5;
          }
          50% {
            transform: scale(1.2);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        @keyframes lock-open {
          0% { transform: rotateY(0deg); }
          100% { transform: rotateY(90deg); }
        }
        .shake-animation {
          animation: shake 0.6s ease-in-out;
        }
        .glow-animation {
          animation: glow-pulse 2s ease-in-out infinite;
        }
        .digit-fill-animation {
          animation: digit-fill 0.5s ease-out;
        }
        .lock-open-animation {
          animation: lock-open 1s ease-in-out forwards;
        }
      `}</style>
      <div className="flex flex-col items-center justify-center space-y-4 sm:space-y-6 md:space-y-8 py-4 sm:py-6 md:py-8 w-full">
        {/* Code Lock Display */}
        <div className="relative w-full max-w-full px-2">
          {/* Lock Mechanism Background */}
          <div className="relative bg-gradient-to-br from-stone-800 to-stone-900 border-2 sm:border-3 md:border-4 border-stone-600 rounded-xl sm:rounded-2xl p-3 sm:p-5 md:p-6 lg:p-8 shadow-2xl">
            {/* Lock Icon at Top */}
            <div className="absolute -top-4 sm:-top-5 md:-top-6 left-1/2 transform -translate-x-1/2 w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-stone-700 border-2 border-stone-600 rounded-full flex items-center justify-center">
              <div className="text-lg sm:text-xl md:text-2xl">{isComplete ? '🔓' : '🔒'}</div>
            </div>

            {/* Code Digits */}
            <div className="flex gap-2 sm:gap-3 md:gap-4 items-center justify-center mt-3 sm:mt-4 flex-wrap">
              {digitStates.map((digit, index) => {
                // Responsive sizing based on number of digits and screen size
                const baseSize = totalDigits <= 5 ? 40 : totalDigits <= 7 ? 36 : 32;
                const responsiveSize = Math.max(28, Math.min(baseSize, 45));
                const digitWidth = responsiveSize;
                const digitHeight = Math.floor(responsiveSize * 1.25);
                const fontSize = responsiveSize < 32 ? 'text-xl' : responsiveSize < 36 ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl';
                const clueNumberSize = responsiveSize < 32 ? 'text-[8px]' : responsiveSize < 36 ? 'text-[9px]' : 'text-[10px]';
                
                return (
                  <div
                    key={index}
                    className="relative"
                  >
                    <div
                      className={`rounded-lg border-2 sm:border-3 flex items-center justify-center font-bold cursor-pointer transition-all min-h-[44px] ${
                        digit.isShaking
                          ? 'shake-animation bg-red-500/50 border-red-400'
                          : digit.isFilled
                          ? digit.isGlowing
                            ? 'glow-animation digit-fill-animation bg-green-500 border-green-400 text-white'
                            : 'bg-green-500 border-green-400 text-white'
                          : 'bg-stone-600 border-stone-500 text-stone-400 hover:bg-stone-500'
                      } ${isComplete && index === totalDigits - 1 ? 'lock-open-animation' : ''} ${fontSize}`}
                      onClick={() => handleDigitClick(index)}
                      style={{
                        width: `${digitWidth}px`,
                        height: `${digitHeight}px`,
                        minWidth: `${digitWidth}px`,
                        minHeight: '44px',
                        borderWidth: '2px',
                        borderStyle: 'solid',
                      }}
                    >
                      {digit.isFilled ? digit.value : '?'}
                    </div>
                    {/* Particle effect when filled */}
                    {digit.isGlowing && (
                      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                        <div className={`text-green-400 ${responsiveSize < 32 ? 'text-lg' : responsiveSize < 36 ? 'text-xl' : 'text-2xl'} animate-ping`}>✨</div>
                      </div>
                    )}
                    {/* Question number label */}
                    <div className={`absolute -bottom-4 sm:-bottom-5 md:-bottom-6 left-1/2 transform -translate-x-1/2 ${clueNumberSize} text-muted-foreground font-semibold`}>
                      Q{index + 1}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Lock Status Text */}
            <div className="mt-4 sm:mt-6 md:mt-8 text-center">
              <p className="text-xs sm:text-sm text-muted-foreground">
                {isComplete ? (
                  <span className="text-green-400 font-bold text-sm sm:text-base md:text-lg">Code Complete! 🔓</span>
                ) : (
                  <span>
                    {codeDigits.filter(d => d !== null).length} / {totalDigits} digits unlocked
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Completion Animation */}
        {isComplete && (
          <div className="text-center space-y-2 sm:space-y-3 md:space-y-4 animate-fade-in px-2">
            <div className="text-4xl sm:text-5xl md:text-6xl animate-pulse">🚪✨</div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-green-400">
              The Dungeon Gates Open!
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              All {totalDigits} digits of the code have been unlocked!
            </p>
          </div>
        )}
      </div>
    </>
  );
};

