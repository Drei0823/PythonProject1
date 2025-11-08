import { Puzzle } from '@/types/game';

/**
 * Generates rational function problems for Practice Mode.
 * These are similar to rational equations but focus on function evaluation
 * or finding specific function values.
 */
export const generateRationalFunction = (difficulty: 'easy' | 'medium' | 'hard'): Puzzle => {
  let equation = '';
  let solution = 0;
  let hints: string[] = [];
  let restrictions: string[] = [];
  let attempts = 0;
  const maxAttempts = 30;

  while (attempts < maxAttempts) {
    attempts++;

    if (difficulty === 'easy') {
      // Easy: Find f(x) for a given x, or find x when f(x) = k
      // Format: f(x) = (x + a)/(x - b), find f(c) = ?
      const xValue = Math.floor(Math.random() * 10) - 4; // -4 to 5
      let bValue = Math.floor(Math.random() * 8) + 1; // 1 to 8
      
      // Ensure xValue doesn't equal bValue
      while (Math.abs(xValue - bValue) < 0.01 && attempts < maxAttempts) {
        bValue = (bValue % 8) + 1;
        attempts++;
      }

      const aValue = Math.floor(Math.random() * 10) - 5; // -5 to 4
      const numerator = xValue + aValue;
      const denominator = xValue - bValue;
      
      if (Math.abs(denominator) < 0.01) continue;
      
      // Prefer whole numbers when possible, otherwise use simple fractions
      const rawResult = numerator / denominator;
      if (Math.abs(rawResult - Math.round(rawResult)) < 0.001) {
        solution = Math.round(rawResult);
      } else {
        solution = Math.round(rawResult * 100) / 100;
      }
      equation = `f(x) = (x + ${aValue})/(x - ${bValue}), find f(${xValue})`;
      restrictions = [`x ≠ ${bValue}`];
      
      hints = [
        `Substitute x = ${xValue} into the function`,
        `f(${xValue}) = (${xValue} + ${aValue})/(${xValue} - ${bValue})`,
        `f(${xValue}) = ${numerator}/(${denominator})`,
        `f(${xValue}) = ${solution}`,
      ];
      
      break;

    } else if (difficulty === 'medium') {
      // Medium: Find x when f(x) = k, or evaluate f(x) for larger values
      // Format: f(x) = (ax + b)/(x - c), find x when f(x) = d
      const a = Math.floor(Math.random() * 10) - 5; // -5 to 4
      let c = Math.floor(Math.random() * 10) - 4; // -4 to 5
      if (c === 0) c = 1;
      
      const xSolution = Math.floor(Math.random() * 12) - 6; // -6 to 5
      if (Math.abs(xSolution - c) < 0.01) continue;
      
      const d = Math.floor(Math.random() * 8) + 2; // 2 to 9
      const b = d * (xSolution - c) - a * xSolution;
      
      if (Math.abs(b) > 20) continue;
      
      solution = xSolution;
      equation = `f(x) = (${a}x + ${b})/(x - ${c}), find x when f(x) = ${d}`;
      restrictions = [`x ≠ ${c}`];
      
      hints = [
        `Set f(x) = ${d}: (${a}x + ${b})/(x - ${c}) = ${d}`,
        `Cross-multiply: ${a}x + ${b} = ${d}(x - ${c})`,
        `Expand: ${a}x + ${b} = ${d}x - ${d * c}`,
        `Rearrange: ${a}x - ${d}x = -${d * c} - ${b}`,
        `Factor: x(${a - d}) = ${-d * c - b}`,
        `Solve: x = ${solution}`,
      ];
      
      break;

    } else {
      // Hard: More complex function evaluations or multi-step problems
      // Format: f(x) = (ax + b)/(x - c), find x when f(x) = d (with larger coefficients)
      const a = Math.floor(Math.random() * 15) - 7; // -7 to 7
      let c = Math.floor(Math.random() * 12) - 5; // -5 to 6
      if (c === 0) c = 1;
      
      const xSolution = Math.floor(Math.random() * 15) - 7; // -7 to 7
      if (Math.abs(xSolution - c) < 0.01) continue;
      
      const d = Math.floor(Math.random() * 10) + 2; // 2 to 11
      const b = d * (xSolution - c) - a * xSolution;
      
      if (Math.abs(a) > 15 || Math.abs(b) > 25) continue;
      
      solution = xSolution;
      equation = `f(x) = (${a}x + ${b})/(x - ${c}), find x when f(x) = ${d}`;
      restrictions = [`x ≠ ${c}`];
      
      hints = [
        `Set f(x) = ${d}: (${a}x + ${b})/(x - ${c}) = ${d}`,
        `Cross-multiply: ${a}x + ${b} = ${d}(x - ${c})`,
        `Expand: ${a}x + ${b} = ${d}x - ${d * c}`,
        `Rearrange: ${a}x - ${d}x = -${d * c} - ${b}`,
        `Factor: x(${a - d}) = ${-d * c - b}`,
        `Solve: x = ${solution}`,
      ];
      
      break;
    }
  }

  // Fallback if generation failed
  if (!isFinite(solution) || equation === '') {
    solution = 3;
    equation = 'f(x) = (x + 2)/(x - 4), find f(3)';
    restrictions = ['x ≠ 4'];
    hints = [
      'Substitute x = 3 into the function',
      'f(3) = (3 + 2)/(3 - 4)',
      'f(3) = 5/(-1)',
      'f(3) = -5',
    ];
  }

  return {
    id: `function-${difficulty}-${Date.now()}-${Math.random()}`,
    equation,
    solution: Math.round(solution * 100) / 100,
    difficulty,
    hints,
    restrictions,
  };
};

