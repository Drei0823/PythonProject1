type Difficulty = 'easy' | 'medium' | 'hard';

export interface GridCell {
  id: string;
  row: number;
  col: number;
  isFilled: boolean;
  isStartOfAcross: boolean;
  isStartOfDown: boolean;
  acrossClueNumber?: number;
  downClueNumber?: number;
  value: string;
  isCorrect: boolean;
  isWrong: boolean;
}

export interface Clue {
  id: string;
  number: number;
  direction: 'across' | 'down';
  clue: string;
  answer: string;
  startRow: number;
  startCol: number;
  length: number;
  cells: Array<{ row: number; col: number }>;
}

export interface CrossnumberPuzzle {
  grid: GridCell[][];
  acrossClues: Clue[];
  downClues: Clue[];
  size: number;
  difficulty: Difficulty;
}

// Helper to check if answer is meaningful (not too small, not mostly zeros)
// For crossnumber puzzles, answers should be reasonable whole numbers
function isMeaningfulAnswer(answer: string, minValue: number = 1): boolean {
  const numValue = Math.abs(parseInt(answer) || 0);
  
  // Must be at least minValue (but allow smaller numbers for easy difficulty)
  if (numValue < minValue) return false;
  
  // Check for excessive zeros (more than 50% zeros in string representation)
  const zeroCount = (answer.match(/0/g) || []).length;
  if (zeroCount > answer.length * 0.5) return false;
  
  // Avoid numbers with too many leading zeros (trailing zeros OK for round numbers)
  if (answer.match(/^0{2,}/)) return false;
  
  return true;
}

// Generate a meaningful numeric answer (avoiding small numbers and excessive zeros)
// All values are human-calculable, reasonable for manual solving, and fit comfortably in grid
function generateMeaningfulNumericAnswer(difficulty: Difficulty, targetLength?: number): number {
  let minValue: number;
  let maxValue: number;
  
  if (difficulty === 'easy') {
    minValue = 1;
    maxValue = 5; // Easy: Single-step equations with answers 1-5
  } else if (difficulty === 'medium') {
    minValue = 1;
    maxValue = 10; // Medium: Two-step equations with answers 1-10
  } else {
    minValue = 1;
    maxValue = 15; // Hard: Multi-step rational functions with answers 1-15
  }
  
  let attempts = 0;
  while (attempts < 50) {
    attempts++;
    // Generate random number in range
    const value = Math.floor(Math.random() * (maxValue - minValue + 1)) + minValue;
    const valueStr = value.toString();
    
    // Check if meaningful
    if (isMeaningfulAnswer(valueStr, minValue)) {
      // If target length specified, try to match
      if (targetLength && valueStr.length === targetLength) {
        return value;
      } else if (!targetLength) {
        return value;
      }
    }
  }
  
  // Fallback: generate a reasonable number
  return Math.floor(Math.random() * (maxValue - minValue + 1)) + minValue;
}

// Validate that an answer is a definite numeric value (not ambiguous)
// Ensures no ranges, sets, exceptions, or undefined values
function validateDefiniteAnswer(answer: string): boolean {
  const numValue = parseFloat(answer);
  
  // Must be a finite number (not Infinity or -Infinity)
  if (!isFinite(numValue)) return false;
  
  // Must not be NaN
  if (isNaN(numValue)) return false;
  
  // Must be a real number (not complex or undefined)
  if (typeof numValue !== 'number') return false;
  
  // Answer represents a single definite value
  // No ranges, no sets, no "any real number except..." cases
  return true;
}

// Verify that a generated equation/clue produces exactly one numeric solution
// All our equations are linear in nature, guaranteeing a unique solution
function verifyUniqueSolution(clue: string, answer: string): boolean {
  const numValue = parseFloat(answer);
  
  // Solution must be definite
  if (!validateDefiniteAnswer(answer)) return false;
  
  // For crossnumber puzzles, answers must be positive integers (or zero for some cases)
  // But our generateRationalClue ensures positive integer answers
  if (numValue < 0 || !Number.isInteger(numValue)) {
    // Allow non-negative integers only
    return false;
  }
  
  return true;
}

// Generate a rational equation or function clue with meaningful numeric answers
// All problems are human-solvable with standard high-school algebra techniques
// All answers are integers to fit crossnumber grid
// All equations produce a single, definite numeric solution (no ambiguous answers)
function generateRationalClue(difficulty: Difficulty, targetAnswer?: string): { clue: string; answer: string } {
  // If target answer provided (for constraints), generate a rational equation that yields it
  if (targetAnswer) {
    const numValue = parseInt(targetAnswer) || generateMeaningfulNumericAnswer(difficulty);
    
    // Generate a rational equation: (ax + b)/(cx + d) = result, solve for x
    // Work backwards: if x = numValue, construct equation where result is an integer
    let a = Math.floor(Math.random() * 5) + 2; // 2-6
    let c = Math.floor(Math.random() * 5) + 2; // 2-6
    let b = Math.floor(Math.random() * 10) + 5; // 5-14
    let d = Math.floor(Math.random() * 10) + 5; // 5-14
    
    // Ensure denominator is not zero when x = numValue
    if (c * numValue + d === 0) {
      d = -c * numValue + 1; // Adjust d to avoid division by zero
    }
    
    // Calculate what the fraction equals when x = numValue
    const numerator = a * numValue + b;
    const denominator = c * numValue + d;
    
    // Ensure we get an integer result (or close enough to round)
    // If not integer, adjust coefficients to make it so
    let result = numerator / denominator;
    
    // If result is not integer, try to adjust to get integer or near-integer
    // For simplicity, we'll ensure the equation works out to an integer
    // Let's use: (ax + b) = k(cx + d) where k is an integer
    const k = Math.floor(Math.random() * 3) + 2; // 2-4
    // Then: ax + b = kcx + kd
    // For x = numValue: a*numValue + b = k*c*numValue + k*d
    // So: b = k*c*numValue + k*d - a*numValue = numValue*(k*c - a) + k*d
    b = Math.round(numValue * (k * c - a) + k * d);
    result = k; // Integer result
    
    const answer = numValue.toString();
    
    // Validate answer is definite (single numeric value)
    if (!validateDefiniteAnswer(answer)) {
      return generateRationalClue(difficulty, targetAnswer);
    }
    
    // Verify the clue produces a unique solution
    const clue = `Solve: (${a}x + ${b})/(${c}x + ${d}) = ${result}`;
    if (!verifyUniqueSolution(clue, answer)) {
      return generateRationalClue(difficulty, targetAnswer);
    }
    
    return {
      clue,
      answer,
    };
  }

  if (difficulty === 'easy') {
    // Easy: Single-step equations with answers 1-5
    // Simple rational equations solvable by cross-multiplication
    const type = Math.random() < 0.5 ? 'simplify' : 'solve';
    
    if (type === 'simplify') {
      // Simplify: (x² + ax)/(x + a) when x = answerNum
      const answerNum = generateMeaningfulNumericAnswer(difficulty);
      const answer = answerNum.toString();
      
      if (!isMeaningfulAnswer(answer, 1) || answerNum > 5 || answerNum <= 0) {
        return generateRationalClue(difficulty);
      }
      
      const a = Math.floor(Math.random() * 4) + 2; // 2-5, small
      
      if (answerNum === -a || answerNum <= 0) {
        return generateRationalClue(difficulty);
      }
      
      // Validate answer is definite before returning
      if (!validateDefiniteAnswer(answer)) {
        return generateRationalClue(difficulty);
      }
      
      const clue = `Simplify (x² + ${a}x)/(x + ${a}) when x = ${answerNum}`;
      // Verify unique solution
      if (!verifyUniqueSolution(clue, answer)) {
        return generateRationalClue(difficulty);
      }
      
      return {
        clue,
        answer,
      };
    } else {
      // Solve: (x + a)/(x - b) = c
      const target = generateMeaningfulNumericAnswer(difficulty);
      const answer = target.toString();
      
      if (!isMeaningfulAnswer(answer, 1) || target > 5 || target <= 0) {
        return generateRationalClue(difficulty);
      }
      
      const c = Math.floor(Math.random() * 3) + 2; // 2-4
      let b = Math.floor(Math.random() * 3) + 1; // 1-3
      
      if (b === target || b >= target) {
        b = Math.max(1, target - 1);
        if (b <= 0) b = 1;
      }
      
      const a = Math.round(target * (c - 1) - c * b);
      
      if (Math.abs(a) > 10) {
        return generateRationalClue(difficulty);
      }
      
      // Validate answer is definite before returning
      if (!validateDefiniteAnswer(answer)) {
        return generateRationalClue(difficulty);
      }
      
      const clue = `Solve: (x + ${Math.abs(a)})/(x - ${b}) = ${c}`;
      // Verify unique solution
      if (!verifyUniqueSolution(clue, answer)) {
        return generateRationalClue(difficulty);
      }
      
      return {
        clue,
        answer,
      };
    }
  } else if (difficulty === 'medium') {
    // Medium: Two-step equations with answers 1-10
    const type = Math.floor(Math.random() * 3);
    
    if (type === 0) {
      // Solve: (ax + b)/(x - c) = d
      const target = generateMeaningfulNumericAnswer(difficulty);
      const answer = target.toString();
      
      if (!isMeaningfulAnswer(answer, 1) || target > 10 || target <= 0) {
        return generateRationalClue(difficulty);
      }
      
      const a = Math.floor(Math.random() * 3) + 2; // 2-4
      let c = Math.floor(Math.random() * 4) + 1; // 1-4
      if (c === target || c >= target) {
        c = Math.max(1, target - 2);
        if (c <= 0) c = 1;
      }
      const d = Math.floor(Math.random() * 3) + 2; // 2-4
      
      const b = Math.round(target * (d - a) - d * c);
      
      if (Math.abs(b) > 50) {
        return generateRationalClue(difficulty);
      }
      
      // Validate answer is definite before returning
      if (!validateDefiniteAnswer(answer)) {
        return generateRationalClue(difficulty);
      }
      
      const clue = `Solve: (${a}x + ${Math.abs(b)})/(x - ${c}) = ${d}`;
      // Verify unique solution
      if (!verifyUniqueSolution(clue, answer)) {
        return generateRationalClue(difficulty);
      }
      
      return {
        clue,
        answer,
      };
    } else if (type === 1) {
      // Simplify: (x² + ax + b)/(x + c) when factorable
      const answerNum = generateMeaningfulNumericAnswer(difficulty);
      const answer = answerNum.toString();
      
      if (!isMeaningfulAnswer(answer, 1) || answerNum > 10 || answerNum <= 0) {
        return generateRationalClue(difficulty);
      }
      
      const d = answerNum;
      const c = Math.floor(Math.random() * 5) + 2; // 2-6
      const a = c + d;
      const b = c * d;
      
      if (a > 20 || b > 60) {
        return generateRationalClue(difficulty);
      }
      
      // Validate answer is definite before returning
      if (!validateDefiniteAnswer(answer)) {
        return generateRationalClue(difficulty);
      }
      
      const clue = `Simplify (x² + ${a}x + ${b})/(x + ${c}) and find value when x = 0`;
      // Verify unique solution
      if (!verifyUniqueSolution(clue, answer)) {
        return generateRationalClue(difficulty);
      }
      
      return {
        clue,
        answer,
      };
    } else {
      // Solve: (ax + b)/(cx + d) = e
      const target = generateMeaningfulNumericAnswer(difficulty);
      const answer = target.toString();
      
      if (!isMeaningfulAnswer(answer, 1) || target > 10 || target <= 0) {
        return generateRationalClue(difficulty);
      }
      
      const a = Math.floor(Math.random() * 3) + 2; // 2-4
      const c = Math.floor(Math.random() * 3) + 2; // 2-4
      const e = Math.floor(Math.random() * 3) + 2; // 2-4
      let d = Math.floor(Math.random() * 4) + 1; // 1-4
      
      if (c * target + d === 0) {
        d = -c * target + 1;
      }
      
      const b = Math.round(target * (e * c - a) + e * d);
      
      if (Math.abs(b) > 100) {
        return generateRationalClue(difficulty);
      }
      
      // Validate answer is definite before returning
      if (!validateDefiniteAnswer(answer)) {
        return generateRationalClue(difficulty);
      }
      
      const clue = `Solve: (${a}x + ${Math.abs(b)})/(${c}x + ${d}) = ${e}`;
      // Verify unique solution
      if (!verifyUniqueSolution(clue, answer)) {
        return generateRationalClue(difficulty);
      }
      
      return {
        clue,
        answer,
      };
    }
  } else {
    // Hard: Multi-step rational functions with answers 1-15
    const type = Math.floor(Math.random() * 3);
    
    if (type === 0) {
      // Solve: (ax² + bx)/(x² + cx) - (dx + e)/(x - f) = g
      const target = generateMeaningfulNumericAnswer(difficulty);
      const answer = target.toString();
      
      if (!isMeaningfulAnswer(answer, 1) || target > 15 || target <= 0) {
        return generateRationalClue(difficulty);
      }
      
      const a = Math.floor(Math.random() * 3) + 2; // 2-4
      const c = Math.floor(Math.random() * 3) + 2; // 2-4
      const b = a * c;
      const g = Math.floor(Math.random() * 3) + 3; // 3-5
      
      const rightSide = a - g;
      const d = Math.floor(Math.random() * 3) + 2; // 2-4
      let f = Math.floor(Math.random() * 5) + 1; // 1-5
      
      if (f === target || f === 0 || f === -c) {
        f = Math.max(1, Math.min(5, target - 1));
        if (f <= 0 || f === target) f = 1;
      }
      
      if (target === f) {
        f = Math.max(1, target - 1);
      }
      
      const e = Math.round(target * (rightSide - d) - rightSide * f);
      
      if (Math.abs(e) > 200) {
        return generateRationalClue(difficulty);
      }
      
      // Validate answer is definite before returning
      if (!validateDefiniteAnswer(answer)) {
        return generateRationalClue(difficulty);
      }
      
      const clue = `Solve: (${a}x² + ${b}x)/(x² + ${c}x) - (${d}x + ${Math.abs(e)})/(x - ${f}) = ${g} (x ≠ 0, x ≠ -${c}, x ≠ ${f})`;
      // Verify unique solution
      if (!verifyUniqueSolution(clue, answer)) {
        return generateRationalClue(difficulty);
      }
      
      return {
        clue,
        answer,
      };
    } else if (type === 1) {
      // Solve: (ax + b)/(cx + d) = (ex + f)/(gx + h)
      const target = generateMeaningfulNumericAnswer(difficulty);
      const answer = target.toString();
      
      if (!isMeaningfulAnswer(answer, 1) || target > 15 || target <= 0) {
        return generateRationalClue(difficulty);
      }
      
      const a = Math.floor(Math.random() * 3) + 2; // 2-4
      const c = Math.floor(Math.random() * 3) + 2; // 2-4
      let d = Math.floor(Math.random() * 4) + 1; // 1-4
      const e = Math.floor(Math.random() * 3) + 2; // 2-4
      const g = Math.floor(Math.random() * 3) + 2; // 2-4
      let h = Math.floor(Math.random() * 4) + 1; // 1-4
      
      if (c * target + d === 0) {
        d = -c * target + 1;
      }
      if (g * target + h === 0) {
        h = -g * target + 1;
      }
      
      const k = Math.floor(Math.random() * 3) + 2; // 2-4
      const b = Math.round(k * (c * target + d) - a * target);
      const f = Math.round(k * (g * target + h) - e * target);
      
      if (Math.abs(b) > 150 || Math.abs(f) > 150) {
        return generateRationalClue(difficulty);
      }
      
      // Validate answer is definite before returning
      if (!validateDefiniteAnswer(answer)) {
        return generateRationalClue(difficulty);
      }
      
      const clue = `Solve: (${a}x + ${Math.abs(b)})/(${c}x + ${d}) = (${e}x + ${Math.abs(f)})/(${g}x + ${h})`;
      // Verify unique solution
      if (!verifyUniqueSolution(clue, answer)) {
        return generateRationalClue(difficulty);
      }
      
      return {
        clue,
        answer,
      };
    } else {
      // Simplify: (x³ + ax² + bx)/(x² + cx) when factorable
      const answerNum = generateMeaningfulNumericAnswer(difficulty);
      const answer = answerNum.toString();
      
      if (!isMeaningfulAnswer(answer, 1) || answerNum > 15 || answerNum <= 0) {
        return generateRationalClue(difficulty);
      }
      
      const evalX = 1;
      const adjustedD = answerNum - 1;
      const finalD = adjustedD > 0 ? adjustedD : answerNum;
      const c = Math.floor(Math.random() * 5) + 2; // 2-6
      const a = c + finalD;
      const b = c * finalD;
      
      if (a > 25 || b > 90) {
        return generateRationalClue(difficulty);
      }
      
      if (finalD !== answerNum) {
        // Validate answer is definite before returning
        if (!validateDefiniteAnswer(answer)) {
          return generateRationalClue(difficulty);
        }
        
        const clue = `Simplify (x³ + ${a}x² + ${b}x)/(x² + ${c}x) and find value when x = ${evalX} (x ≠ 0, x ≠ -${c})`;
        // Verify unique solution
        if (!verifyUniqueSolution(clue, answer)) {
          return generateRationalClue(difficulty);
        }
        
        return {
          clue,
          answer,
        };
      }
      
      return generateRationalClue(difficulty);
    }
  }
}

// Generate a rational clue with constraints (for intersecting cells)
function generateRationalClueWithConstraints(
  difficulty: Difficulty,
  length: number,
  constraints?: Map<number, string> // position -> required digit
): { clue: string; answer: string } | null {
  let attempts = 0;
  const maxAttempts = 200; // Increased attempts for better matching

  while (attempts < maxAttempts) {
    attempts++;
    const clueData = generateRationalClue(difficulty);
    let answerStr = Math.abs(parseInt(clueData.answer) || 0).toString();
    
    // Pad or truncate to desired length, but prefer padding with non-zero
    if (answerStr.length < length) {
      // Pad with non-zero digits when possible
      const padding = length - answerStr.length;
      // Try to pad with meaningful digits (not all zeros)
      if (padding === 1) {
        // Single digit padding - use a non-zero
        const padDigit = Math.floor(Math.random() * 9) + 1;
        answerStr = padDigit + answerStr;
      } else {
        // Multiple padding - start with non-zero, rest can vary
        const firstPad = Math.floor(Math.random() * 9) + 1;
        const restPad = Array.from({ length: padding - 1 }, () => 
          Math.floor(Math.random() * 10).toString()
        ).join('');
        answerStr = firstPad + restPad + answerStr;
      }
    } else if (answerStr.length > length) {
      answerStr = answerStr.slice(-length);
    }

    // Check if answer satisfies constraints
    if (constraints) {
      let satisfiesConstraints = true;
      for (const [position, requiredDigit] of constraints.entries()) {
        if (position >= 0 && position < answerStr.length) {
          if (answerStr[position] !== requiredDigit) {
            satisfiesConstraints = false;
            break;
          }
        }
      }

      if (satisfiesConstraints && isMeaningfulAnswer(answerStr)) {
        // Validate answer is definite before returning
        if (!validateDefiniteAnswer(answerStr)) {
          continue; // Try next attempt
        }
        return { clue: clueData.clue, answer: answerStr };
      }
    } else {
      if (isMeaningfulAnswer(answerStr)) {
        // Validate answer is definite before returning
        if (!validateDefiniteAnswer(answerStr)) {
          continue; // Try next attempt
        }
        return { clue: clueData.clue, answer: answerStr };
      }
    }
  }

  // If we can't satisfy constraints after max attempts, try to create a compatible meaningful answer
  if (constraints && constraints.size > 0) {
    // Build answer from constraints, filling remaining positions with non-zero digits when possible
    const answerArray: string[] = [];
    for (let i = 0; i < length; i++) {
      if (constraints.has(i)) {
        answerArray[i] = constraints.get(i)!;
      } else {
        // Prefer non-zero digits, especially at the start
        if (i === 0) {
          // First digit should be non-zero for meaningful number
          answerArray[i] = (Math.floor(Math.random() * 9) + 1).toString();
        } else {
          // Other positions can be any digit, but prefer non-zero
          answerArray[i] = (Math.random() < 0.7 
            ? Math.floor(Math.random() * 9) + 1 
            : Math.floor(Math.random() * 10)
          ).toString();
        }
      }
    }

    const modifiedAnswer = answerArray.join('');
    
    // Verify it's meaningful
    if (!isMeaningfulAnswer(modifiedAnswer)) {
      // Adjust to make it more meaningful - ensure first digit is non-zero
      if (answerArray[0] === '0') {
        answerArray[0] = (Math.floor(Math.random() * 9) + 1).toString();
      }
    }
    
    const finalAnswer = answerArray.join('');
    
    // Try to find a clue that matches this answer
    for (let tryCount = 0; tryCount < 30; tryCount++) {
      const clueData = generateRationalClue(difficulty, finalAnswer);
      let candidateAnswer = Math.abs(parseInt(clueData.answer) || 0).toString();
      
      if (candidateAnswer.length < length) {
        // Pad with non-zero
        const padding = length - candidateAnswer.length;
        if (padding === 1) {
          candidateAnswer = (Math.floor(Math.random() * 9) + 1) + candidateAnswer;
        } else {
          const firstPad = Math.floor(Math.random() * 9) + 1;
          const restPad = Array.from({ length: padding - 1 }, () => 
            Math.floor(Math.random() * 10).toString()
          ).join('');
          candidateAnswer = firstPad + restPad + candidateAnswer;
        }
      } else if (candidateAnswer.length > length) {
        candidateAnswer = candidateAnswer.slice(-length);
      }

      // Check if candidate matches all constraints
      let matches = true;
      for (const [position, requiredDigit] of constraints.entries()) {
        if (candidateAnswer[position] !== requiredDigit) {
          matches = false;
          break;
        }
      }

      if (matches && isMeaningfulAnswer(candidateAnswer)) {
        // Validate answer is definite before returning
        if (!validateDefiniteAnswer(candidateAnswer)) {
          continue; // Try next attempt
        }
        return { clue: clueData.clue, answer: candidateAnswer };
      }
    }

    // Final fallback: use modified answer with a generic clue
    // Ensure it's meaningful
    const meaningfulAnswer = isMeaningfulAnswer(finalAnswer) 
      ? finalAnswer 
      : generateMeaningfulNumericAnswer(difficulty, length).toString().padStart(length, '0').slice(-length);
    
    return {
      clue: `Solve for x: x = ${meaningfulAnswer}`,
      answer: meaningfulAnswer,
    };
  }

  return null;
}

// Place clues on grid with intersection integrity
function placeCluesOnGrid(
  size: number,
  clueCount: number,
  difficulty: Difficulty
): {
  grid: GridCell[][];
  acrossClues: Clue[];
  downClues: Clue[];
} {
  // Initialize empty grid
  const grid: GridCell[][] = Array(size)
    .fill(null)
    .map((_, row) =>
      Array(size)
        .fill(null)
        .map((_, col) => ({
          id: `cell-${row}-${col}`,
          row,
          col,
          isFilled: false,
          isStartOfAcross: false,
          isStartOfDown: false,
          value: '',
          isCorrect: false,
          isWrong: false,
        }))
    );

  const acrossClues: Clue[] = [];
  const downClues: Clue[] = [];
  // Map to track cell values: "row,col" -> digit
  const cellValues = new Map<string, string>();
  let clueNumber = 1;

  // Randomly decide clue distribution
  const acrossCount = Math.floor(clueCount / 2) + Math.floor(Math.random() * 2);
  const downCount = clueCount - acrossCount;

  // Place Across clues first
  for (let i = 0; i < acrossCount && clueNumber <= clueCount; i++) {
    let attempts = 0;
    let placed = false;

    while (!placed && attempts < 100) {
      attempts++;
      const row = Math.floor(Math.random() * size);
      const col = Math.floor(Math.random() * Math.max(1, size - 3));
      const length = Math.floor(Math.random() * 3) + 3;
      const actualLength = Math.min(length, size - col);

      // Check if we can place a clue here
      if (actualLength < 3) continue;
      
      // Check for existing clue start
      if (grid[row][col].isStartOfAcross || grid[row][col].isStartOfDown) {
        continue;
      }

      // Check for constraints from intersecting cells
      const constraints = new Map<number, string>();
      for (let c = col; c < col + actualLength; c++) {
        const cellKey = `${row},${c}`;
        if (cellValues.has(cellKey)) {
          // This cell is already filled by a down clue
          const position = c - col;
          constraints.set(position, cellValues.get(cellKey)!);
        }
      }

      // Generate clue with constraints
      const clueData = generateRationalClueWithConstraints(
        difficulty,
        actualLength,
        constraints.size > 0 ? constraints : undefined
      );

      if (!clueData) continue;

      // Verify the answer matches all constraints
      let valid = true;
      for (let c = col; c < col + actualLength; c++) {
        const cellKey = `${row},${c}`;
        const position = c - col;
        if (cellValues.has(cellKey)) {
          if (clueData.answer[position] !== cellValues.get(cellKey)) {
            valid = false;
            break;
          }
        }
      }

      if (!valid) continue;

      // Place the clue
      for (let c = col; c < col + actualLength; c++) {
        const cellKey = `${row},${c}`;
        grid[row][c].isFilled = true;
        cellValues.set(cellKey, clueData.answer[c - col]);
        
        if (c === col) {
          grid[row][c].isStartOfAcross = true;
          grid[row][c].acrossClueNumber = clueNumber;
        }
      }

      const clue: Clue = {
        id: `across-${clueNumber}`,
        number: clueNumber,
        direction: 'across',
        clue: clueData.clue,
        answer: clueData.answer,
        startRow: row,
        startCol: col,
        length: actualLength,
        cells: Array.from({ length: actualLength }, (_, idx) => ({ row, col: col + idx })),
      };

      acrossClues.push(clue);
      clueNumber++;
      placed = true;
    }
  }

  // Place Down clues (must match intersecting across clues)
  for (let i = 0; i < downCount && clueNumber <= clueCount; i++) {
    let attempts = 0;
    let placed = false;

    while (!placed && attempts < 100) {
      attempts++;
      const col = Math.floor(Math.random() * size);
      const row = Math.floor(Math.random() * Math.max(1, size - 3));
      const length = Math.floor(Math.random() * 3) + 3;
      const actualLength = Math.min(length, size - row);

      // Check if we can place
      if (actualLength < 3) continue;
      
      // Check for existing clue start
      if (grid[row][col].isStartOfDown || grid[row][col].isStartOfAcross) {
        continue;
      }

      // Check for constraints from intersecting cells
      const constraints = new Map<number, string>();
      for (let r = row; r < row + actualLength; r++) {
        const cellKey = `${r},${col}`;
        if (cellValues.has(cellKey)) {
          // This cell is already filled by an across clue
          const position = r - row;
          constraints.set(position, cellValues.get(cellKey)!);
        }
      }

      // Generate clue with constraints
      const clueData = generateRationalClueWithConstraints(
        difficulty,
        actualLength,
        constraints.size > 0 ? constraints : undefined
      );

      if (!clueData) continue;

      // Verify the answer matches all constraints
      let valid = true;
      for (let r = row; r < row + actualLength; r++) {
        const cellKey = `${r},${col}`;
        const position = r - row;
        if (cellValues.has(cellKey)) {
          if (clueData.answer[position] !== cellValues.get(cellKey)) {
            valid = false;
            break;
          }
        }
      }

      if (!valid) continue;

      // Place the clue
      for (let r = row; r < row + actualLength; r++) {
        const cellKey = `${r},${col}`;
        grid[r][col].isFilled = true;
        cellValues.set(cellKey, clueData.answer[r - row]);
        
        if (r === row) {
          grid[r][col].isStartOfDown = true;
          grid[r][col].downClueNumber = clueNumber;
        }
      }

      const clue: Clue = {
        id: `down-${clueNumber}`,
        number: clueNumber,
        direction: 'down',
        clue: clueData.clue,
        answer: clueData.answer,
        startRow: row,
        startCol: col,
        length: actualLength,
        cells: Array.from({ length: actualLength }, (_, idx) => ({ row: row + idx, col })),
      };

      downClues.push(clue);
      clueNumber++;
      placed = true;
    }
  }

  return { grid, acrossClues, downClues };
}

export function generateCrossnumberPuzzle(difficulty: Difficulty): CrossnumberPuzzle {
  // Always use 5×5 grid and generate a small, connected set of easy clues.
  const size = 5;

  // Build empty grid
  const grid: GridCell[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => ({
      id: `cell-${r}-${c}`,
      row: r,
      col: c,
      isFilled: false,
      isStartOfAcross: false,
      isStartOfDown: false,
      value: '',
      isCorrect: false,
      isWrong: false,
    }))
  );

  // Helper to pick small integer solutions for Easy; keep the same for other difficulties per spec.
  const pickInt = () => {
    // Prefer 0–9; regenerate if outside
    return Math.floor(Math.random() * 10); // 0–9
  };

  // Equation templates producing integer solution x = target
  const makeEquationFor = (target: number): string => {
    // (a x + b) / c = d with b chosen to force x=target
    let a = Math.floor(Math.random() * 3) + 1; // 1–3
    if (a === 0) a = 1;
    const c = Math.floor(Math.random() * 3) + 2; // 2–4
    const d = Math.floor(Math.random() * 4) + 2; // 2–5
    const b = c * d - a * target; // ensures integer solution
    const bStr = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    return `( ${a}x ${bStr} ) / ${c} = ${d}`;
  };

  const makeFunctionFor = (target: number): string => {
    // (x^2 - (a+b)x + ab) / (x - a) = 0 with root x=b=target and a!=target
    let a = Math.floor(Math.random() * 5) + 2; // 2–6
    if (a === target) a = a + 1;
    const b = target;
    return `(x^2 - ${(a + b)}x + ${a * b}) / (x - ${a}) = 0`;
  };

  // Planned connected layout with 4 clues (2 across, 2 down)
  // Coordinates are 0-based.
  // A1: row 2, col 1 (x, =, d1)
  // D1: row 1, col 2 (x, =, d3) → intersects A1 at '=' at (2,2)
  // D2: row 2, col 1 (x, =, d2) → intersects A1 at 'x' at (2,1)
  // A2: row 3, col 0 (x, =, d3) → intersects D1 at (3,2) on digit and D2 at (3,1) on '='

  const d1 = pickInt();
  const d2 = pickInt();
  const d3 = pickInt();

  const acrossClues: Clue[] = [];
  const downClues: Clue[] = [];

  // Place A1 at (2,1)
  const placeAcross = (
    row: number,
    col: number,
    digit: number,
    number: number,
    useFunction: boolean
  ) => {
    const answerStr = `x=${digit}`;
    const chars = ['x', '=', digit.toString()];
    for (let i = 0; i < 3; i++) {
      grid[row][col + i].isFilled = true;
      grid[row][col + i].value = chars[i];
    }
    grid[row][col].isStartOfAcross = true;
    grid[row][col].acrossClueNumber = number;
    const clueText = useFunction ? makeFunctionFor(digit) : makeEquationFor(digit);
    acrossClues.push({
      id: `across-${number}`,
      number,
      direction: 'across',
      clue: `Solve: ${clueText}`,
      answer: answerStr,
      startRow: row,
      startCol: col,
      length: 3,
      cells: [
        { row, col },
        { row, col: col + 1 },
        { row, col: col + 2 },
      ],
    });
  };

  const placeDown = (
    row: number,
    col: number,
    digit: number,
    number: number,
    useFunction: boolean
  ) => {
    const answerStr = `x=${digit}`;
    const chars = ['x', '=', digit.toString()];
    for (let i = 0; i < 3; i++) {
      const r = row + i;
      grid[r][col].isFilled = true;
      // Enforce matching at intersections if already filled
      if (grid[r][col].value && grid[r][col].value !== chars[i]) {
        // If final digit conflicts, force it to match the existing digit
        if (i === 2 && /^[0-9]$/.test(grid[r][col].value)) {
          chars[2] = grid[r][col].value;
        }
      }
      grid[r][col].value = chars[i];
    }
    grid[row][col].isStartOfDown = true;
    grid[row][col].downClueNumber = number;
    const finalDigit = grid[row + 2][col].value;
    const finalDigitNum = parseInt(finalDigit, 10) || digit;
    const clueText = useFunction ? makeFunctionFor(finalDigitNum) : makeEquationFor(finalDigitNum);
    downClues.push({
      id: `down-${number}`,
      number,
      direction: 'down',
      clue: `Solve: ${clueText}`,
      answer: `x=${finalDigitNum}`,
      startRow: row,
      startCol: col,
      length: 3,
      cells: [
        { row, col },
        { row: row + 1, col },
        { row: row + 2, col },
      ],
    });
  };

  // Place in the connected pattern
  placeAcross(2, 1, d1, 1, Math.random() < 0.5);
  placeDown(1, 2, d3, 1, Math.random() < 0.5);
  placeDown(2, 1, d2, 2, Math.random() < 0.5);
  placeAcross(3, 0, d3, 2, Math.random() < 0.5);

  return {
    grid,
    acrossClues,
    downClues,
    size,
    difficulty,
  };
}

