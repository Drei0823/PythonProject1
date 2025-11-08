/**
 * Normalizes input by removing unnecessary spaces and handling various formats
 * Examples: "x=1", "x = 2", "x= 3", "x =4" all extract the value "1", "2", "3", "4"
 */
export const normalizeInput = (input: string): string => {
  if (!input || input.trim() === '') return '';
  
  let normalized = input.trim();
  
  // First, try to extract value from expressions like "x=1", "x = 2", "x= 3", "x =4"
  // Pattern: variable name (x, y, z, etc.) followed by = (with optional spaces) followed by value
  const expressionMatch = normalized.match(/^[a-zA-Z]+\s*=\s*(.+)$/);
  if (expressionMatch) {
    normalized = expressionMatch[1].trim();
  }
  
  // Remove spaces around operators (but keep the operators)
  normalized = normalized.replace(/\s*([+\-*/])\s*/g, '$1');
  
  // Remove spaces around parentheses
  normalized = normalized.replace(/\s*\(\s*/g, '(');
  normalized = normalized.replace(/\s*\)\s*/g, ')');
  
  return normalized.trim();
};

/**
 * Validates answers accepting multiple formats:
 * - Whole numbers: 1, 5, 10
 * - Decimals: 0.5, 0.75, 1.5
 * - Fractions: 1/2, 3/4, 5/2
 * - Leading decimals: .5, .75
 * - Expressions: x=1, x = 2, x=3 (normalized to extract the value)
 */
export const parseAnswer = (input: string): number | null => {
  if (!input || input.trim() === '') return null;
  
  // Normalize the input first
  const normalized = normalizeInput(input);
  
  // Try parsing as fraction first (e.g., "1/2", "3/4")
  const fractionMatch = normalized.match(/^(-?\d+)\s*\/\s*(-?\d+)$/);
  if (fractionMatch) {
    const numerator = parseFloat(fractionMatch[1]);
    const denominator = parseFloat(fractionMatch[2]);
    if (denominator !== 0 && isFinite(numerator) && isFinite(denominator)) {
      return numerator / denominator;
    }
  }
  
  // Try parsing as decimal or whole number
  const decimalValue = parseFloat(normalized);
  if (!isNaN(decimalValue) && isFinite(decimalValue)) {
    return decimalValue;
  }
  
  return null;
};

/**
 * Checks if user answer matches the correct answer, accepting multiple formats
 */
export const validateAnswer = (userInput: string, correctAnswer: number, tolerance: number = 0.01): boolean => {
  const userValue = parseAnswer(userInput);
  if (userValue === null) return false;
  
  return Math.abs(userValue - correctAnswer) < tolerance;
};

/**
 * Formats answer for display (prefers whole numbers, then decimals, then fractions)
 */
export const formatAnswerForDisplay = (answer: number): string => {
  // If it's a whole number, return as is
  if (Number.isInteger(answer)) {
    return answer.toString();
  }
  
  // Check if it's a common fraction
  const tolerance = 0.0001;
  const commonFractions = [
    { value: 1/2, fraction: '1/2' },
    { value: 1/3, fraction: '1/3' },
    { value: 2/3, fraction: '2/3' },
    { value: 1/4, fraction: '1/4' },
    { value: 3/4, fraction: '3/4' },
    { value: 1/5, fraction: '1/5' },
    { value: 2/5, fraction: '2/5' },
    { value: 3/5, fraction: '3/5' },
    { value: 4/5, fraction: '4/5' },
  ];
  
  for (const frac of commonFractions) {
    if (Math.abs(answer - frac.value) < tolerance) {
      return frac.fraction;
    }
  }
  
  // Otherwise, return as decimal with up to 2 decimal places
  return answer.toFixed(2).replace(/\.?0+$/, '');
};

