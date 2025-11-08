interface GemCounterProps {
  gems: number;
}

export const GemCounter = ({ gems }: GemCounterProps) => {
  return (
    <div className="flex items-center gap-2 bg-secondary/50 backdrop-blur px-4 py-2 rounded-full border border-accent/30">
      <img 
        src="/gem.png" 
        alt="Gem" 
        className="w-6 h-6 object-contain animate-glow"
      />
      <span className="text-xl font-bold text-gem-glow">{gems}</span>
    </div>
  );
};

