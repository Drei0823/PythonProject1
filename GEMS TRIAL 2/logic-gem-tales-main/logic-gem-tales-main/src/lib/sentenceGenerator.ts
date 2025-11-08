type Difficulty = 'easy' | 'medium' | 'hard';

interface SentenceWord {
  id: string;
  text: string;
  position: number | null;
  isLocked: boolean;
}

export interface GeneratedSentence {
  words: SentenceWord[];
  sentence: string;
}

// Curated sentences with motivational content and famous quotes
// Organized by word count to match difficulty requirements (3, 5, 7 words)
const sentenceBank = {
  easy: [
    // 3-word motivational sentences
    'Every challenge grows us.',
    'Logic sharpens minds.',
    'Problems build patience.',
    'Learning opens doors.',
    'Practice makes perfect.',
    'Math teaches clarity.',
    'Thinking builds wisdom.',
    'Effort creates success.',
    'Puzzles strengthen minds.',
    'Reason guides truth.',
  ],
  medium: [
    // 5-word motivational sentences and quotes
    'Every challenge is opportunity to grow.',
    'Logic and reasoning sharpen the mind.',
    'Solving puzzles builds patience and clarity.',
    'Mathematics is the music of reason.',
    'Practice transforms effort into mastery.',
    'Problems are opportunities in disguise.',
    'Learning never ends it evolves.',
    'Perseverance conquers all obstacles.',
    'Curiosity drives discovery and understanding.',
    'The essence of mathematics is simplicity.',
    'Pure mathematics is poetry of logic.',
    'Through struggle we find strength.',
    'Every mistake is learning moment.',
    'Understanding comes through patient practice.',
    'Logic illuminates paths to truth.',
  ],
  hard: [
    // 7-word sentences with famous quotes
    'Pure mathematics is poetry of logical ideas.',
    'Mathematics is the music of reason itself.',
    'The essence of mathematics makes things simple.',
    'Every challenge is opportunity to grow stronger.',
    'Logic and reasoning sharpen mind build wisdom.',
    'Solving puzzles builds patience clarity and understanding.',
    'Through persistent effort we discover patterns solutions.',
    'Problems seem impossible become possible with patience.',
    'Mathematics teaches us to think clearly precisely.',
    'The pursuit of knowledge requires curiosity perseverance.',
    'Learning mathematics develops both logical creative thinking.',
    'Every equation solved is step toward mastery.',
    'Understanding comes through patient practice and analysis.',
    'The beauty of mathematics lies in elegant simplicity.',
    'Logic illuminates the path to truth understanding.',
  ],
};

// Track used sentences to avoid repetition within a session
const usedSentences: Set<string> = new Set();

// Shuffle array utility
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Get a random sentence that hasn't been used recently
function getRandomSentence(difficulty: Difficulty): string {
  const available = sentenceBank[difficulty];
  const unused = available.filter(s => !usedSentences.has(s));
  
  let sentence: string;
  if (unused.length > 0) {
    sentence = unused[Math.floor(Math.random() * unused.length)];
  } else {
    // All sentences used, reset and pick randomly
    usedSentences.clear();
    sentence = available[Math.floor(Math.random() * available.length)];
  }
  
  // Mark as used
  usedSentences.add(sentence);
  
  return sentence;
}

// Generate a sentence based on difficulty
export function generateSentence(difficulty: Difficulty): GeneratedSentence {
  const sentence = getRandomSentence(difficulty);
  
  // Split sentence into words and create word objects
  // Handle punctuation by removing it from words but keeping sentence structure
  const sentenceWords = sentence.split(/\s+/).map(word => word.replace(/[.,!?]/g, ''));
  
  const words: SentenceWord[] = sentenceWords.map((word, index) => ({
    id: `word-${index}-${Date.now()}-${Math.random()}`,
    text: word,
    position: null,
    isLocked: false,
  }));

  // Return words in original order (they'll be shuffled in ForestLevel component)
  return {
    words,
    sentence,
  };
}
