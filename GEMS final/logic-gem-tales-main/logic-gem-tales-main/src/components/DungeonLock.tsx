import { useEffect, useState } from 'react';

interface SlotState {
  isSolved: boolean;
  isShaking: boolean;
}

interface DungeonLockProps {
  solvedCount: number;
  totalSlots: number;
  onSlotError: (slotIndex: number) => void;
  isComplete: boolean;
}

export const DungeonLock = ({
  solvedCount,
  totalSlots,
  onSlotError,
  isComplete,
}: DungeonLockProps) => {
  const [slots, setSlots] = useState<SlotState[]>(
    Array(totalSlots).fill(null).map(() => ({ isSolved: false, isShaking: false }))
  );

  useEffect(() => {
    setSlots((prev) =>
      prev.map((slot, index) => ({
        ...slot,
        isSolved: index < solvedCount,
        isShaking: false,
      }))
    );
  }, [solvedCount, totalSlots]);

  const handleSlotClick = (index: number) => {
    if (!slots[index].isSolved) {
      setSlots((prev) =>
        prev.map((s, i) => (i === index ? { ...s, isShaking: true } : s))
      );
      onSlotError(index);
      setTimeout(() => {
        setSlots((prev) =>
          prev.map((s, i) => (i === index ? { ...s, isShaking: false } : s))
        );
      }, 600);
    }
  };

  return (
    <>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translate(-50%, -50%) translateX(0); }
          25% { transform: translate(-50%, -50%) translateX(-10px); }
          75% { transform: translate(-50%, -50%) translateX(10px); }
        }
        @keyframes glow-pulse {
          0%, 100% { box-shadow: 0 0 0px rgba(34, 197, 94, 0); }
          50% { box-shadow: 0 0 20px rgba(34, 197, 94, 0.8); }
        }
        @keyframes particle-float {
          0% { transform: translate(-50%, -50%) scale(0) translateY(0); opacity: 1; }
          50% { transform: translate(-50%, -50%) scale(1.5) translateY(-15px); opacity: 0.8; }
          100% { transform: translate(-50%, -50%) scale(0) translateY(-30px); opacity: 0; }
        }
        @keyframes lock-rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes gate-open {
          0% { transform: scale(0); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes gate-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
        .shake-animation {
          animation: shake 0.6s ease-in-out;
        }
        .glow-animation {
          animation: glow-pulse 2s ease-in-out infinite;
        }
        .particle-animation {
          animation: particle-float 1.5s ease-out infinite;
          animation-delay: var(--delay, 0s);
        }
        .lock-rotate {
          animation: lock-rotate 2s linear;
        }
        .gate-open {
          animation: gate-open 0.5s ease-out;
        }
        .gate-pulse {
          animation: gate-pulse 1s ease-in-out infinite;
        }
      `}</style>
      <div className="flex flex-col items-center justify-center space-y-8 py-8">
        <div
          className={`relative ${isComplete ? 'lock-rotate' : ''}`}
        >
          {/* Lock Mechanism Background */}
          <div className="w-64 h-64 relative rounded-full bg-gradient-to-br from-stone-700 to-stone-900 border-4 border-stone-600 shadow-2xl flex items-center justify-center">
            {/* Central Gear/Circle */}
            <div className="absolute w-32 h-32 rounded-full bg-gradient-to-br from-stone-600 to-stone-800 border-2 border-stone-500 flex items-center justify-center">
              <div className="text-2xl">🔒</div>
            </div>

            {/* Slots arranged in a circle */}
            {slots.map((slot, index) => {
              const angle = (index * 2 * Math.PI) / totalSlots - Math.PI / 2;
              const radius = 90;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;

              return (
                <div
                  key={index}
                  className={`absolute ${
                    slot.isShaking ? 'shake-animation' : ''
                  }`}
                  style={{
                    left: `calc(50% + ${x}px)`,
                    top: `calc(50% + ${y}px)`,
                  }}
                >
                  <div
                    className={`w-12 h-12 rounded-lg border-2 flex items-center justify-center text-2xl cursor-pointer transition-all ${
                      slot.isSolved
                        ? 'bg-green-500 border-green-400 glow-animation'
                        : slot.isShaking
                        ? 'bg-red-500/50 border-red-400'
                        : 'bg-stone-600 border-stone-500 hover:scale-110'
                    }`}
                    onClick={() => handleSlotClick(index)}
                  >
                    {slot.isSolved ? '✓' : index + 1}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Rune Particles Effect when slot is solved */}
          {slots.map((slot, index) =>
            slot.isSolved ? (
              <div
                key={`particle-${index}`}
                className="absolute particle-animation pointer-events-none"
                style={{
                  left: `calc(50% + ${Math.cos((index * 2 * Math.PI) / totalSlots - Math.PI / 2) * 90}px)`,
                  top: `calc(50% + ${Math.sin((index * 2 * Math.PI) / totalSlots - Math.PI / 2) * 90}px)`,
                  '--delay': `${index * 0.2}s`,
                } as React.CSSProperties}
              >
                <div className="text-green-400 text-xl">✨</div>
              </div>
            ) : null
          )}
        </div>

        {/* Completion Animation */}
        {isComplete && (
          <div className="text-center space-y-4 gate-open">
            <div className="text-6xl gate-pulse">🚪</div>
            <h2 className="text-3xl font-bold text-green-400 animate-fade-in">
              The Dungeon Gates Open!
            </h2>
          </div>
        )}

        {/* Progress Text */}
        <div className="text-center">
          <p className="text-muted-foreground">
            {solvedCount} / {totalSlots} slots unlocked
          </p>
        </div>
      </div>
    </>
  );
};

