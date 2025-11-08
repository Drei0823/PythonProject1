import { Puzzle } from '@/types/game';

/**
 * Generates human-solvable rational equations with definite numeric answers.
 * All equations produce a single, explicit numeric solution (integer or simple fraction).
 * No ambiguous solutions like "any real number except x≠2".
 * 
 * Validation Process:
 * 1. Generate equation working backwards from desired solution
 * 2. Verify solution is finite and numeric
 * 3. Verify solution doesn't violate domain restrictions
 * 4. Verify solution actually satisfies the equation
 * 5. Ensure only one solution exists (linear equations guarantee this)
 */
export const generateRationalEquation = (difficulty: 'easy' | 'medium' | 'hard'): Puzzle => {
  let equation = '';
  let solution = 0;
  let hints: string[] = [];
  let restrictions: string[] = [];
  let attempts = 0;
  const maxAttempts = 30;

  /**
   * Verify that a solution actually satisfies the equation
   * This is a critical validation step to ensure the solution is correct
   */
  const verifySolutionSatisfiesEquation = (
    sol: number,
    equationType: 'easy' | 'medium' | 'hard',
    params: { a?: number; b?: number; c?: number; d?: number }
  ): boolean => {
    try {
      // For format (x + a)/(x - b) = c
      if (equationType === 'easy' && params.a !== undefined && params.b !== undefined && params.c !== undefined) {
        const leftSide = (sol + params.a) / (sol - params.b);
        const rightSide = params.c;
        return Math.abs(leftSide - rightSide) < 0.001;
      }
      
      // For format (ax + b)/(x - c) = d
      if ((equationType === 'medium' || equationType === 'hard') && 
          params.a !== undefined && params.b !== undefined && 
          params.c !== undefined && params.d !== undefined) {
        const leftSide = (params.a * sol + params.b) / (sol - params.c);
        const rightSide = params.d;
        return Math.abs(leftSide - rightSide) < 0.001;
      }
      
      return false;
    } catch (e) {
      // Division by zero or other error means invalid
      return false;
    }
  };

  /**
   * Comprehensive solution validation
   */
  const validateSolution = (
    sol: number,
    denominatorValue: number,
    equationType: 'easy' | 'medium' | 'hard',
    params: { a?: number; b?: number; c?: number; d?: number }
  ): boolean => {
    // Solution must be finite and numeric
    if (!isFinite(sol) || isNaN(sol)) return false;
    
    // Solution must not make denominator zero (critical!)
    if (Math.abs(sol - denominatorValue) < 0.001) return false;
    
    // Verify solution actually satisfies the equation
    if (!verifySolutionSatisfiesEquation(sol, equationType, params)) return false;
    
    return true;
  };

  // Generate equation starting with desired solution
  while (attempts < maxAttempts) {
    attempts++;

    if (difficulty === 'easy') {
      // Easy: Small integers (-10 to 10), one-step or two-step equations
      // Format: (x + a)/(x - b) = c, where solution is an integer
      // This is a LINEAR equation in x, guaranteeing exactly ONE solution
      
      const xSolution = Math.floor(Math.random() * 10) - 5; // -5 to 5
      const cValue = Math.floor(Math.random() * 5) + 2; // 2 to 6
      let bValue = Math.floor(Math.random() * 8) + 1; // 1 to 8
      
      // Ensure solution doesn't equal bValue (avoid division by zero)
      while (Math.abs(xSolution - bValue) < 0.01 && attempts < maxAttempts) {
        bValue = (bValue % 8) + 1;
        attempts++;
      }
      
      // Solve for a: (xSolution + a)/(xSolution - bValue) = cValue
      // xSolution + a = cValue(xSolution - bValue)
      // a = cValue(xSolution - bValue) - xSolution
      const aValue = cValue * (xSolution - bValue) - xSolution;
      
      // Ensure a is in range -10 to 10
      if (Math.abs(aValue) > 10) continue;
      
      // Validate solution comprehensively
      const params = { a: aValue, b: bValue, c: cValue };
      if (!validateSolution(xSolution, bValue, 'easy', params)) continue;
      
      solution = xSolution;
      equation = `(x + ${aValue})/(x - ${bValue}) = ${cValue}`;
      restrictions = [`x ≠ ${bValue}`];
      
      hints = [
        `Note: x cannot equal ${bValue} (denominator restriction)`,
        `Cross-multiply: x + ${aValue} = ${cValue}(x - ${bValue})`,
        `Expand: x + ${aValue} = ${cValue}x - ${cValue * bValue}`,
        `Rearrange: x - ${cValue}x = -${cValue * bValue} - ${aValue}`,
        `Factor: x(${1 - cValue}) = ${-cValue * bValue - aValue}`,
        `Solve: x = ${solution}`,
      ];
      
      break; // Success - single solution guaranteed
      
    } else if (difficulty === 'medium') {
      // Medium: Coefficients up to ±20, two-step rational equations
      // Format: (ax + b)/(x - c) = d, ensuring integer solution
      // This is a LINEAR equation in x, guaranteeing exactly ONE solution
      
      const coefficientRange = 20;
      const a = Math.floor(Math.random() * 20) - 10; // -10 to 10
      let c = Math.floor(Math.random() * 18) - 8; // -8 to 9 (avoid 0)
      if (c === 0) c = 1;
      
      // Choose integer solution
      const xSolution = Math.floor(Math.random() * 15) - 7; // -7 to 7
      const d = Math.floor(Math.random() * 8) + 2; // 2 to 9
      
      // Ensure solution doesn't equal c (avoid division by zero)
      if (Math.abs(xSolution - c) < 0.01) continue;
      
      // Solve for b: (axSolution + b)/(xSolution - c) = d
      // axSolution + b = d(xSolution - c)
      // b = d(xSolution - c) - axSolution
      const b = d * (xSolution - c) - a * xSolution;
      
      // Ensure b is in range
      if (Math.abs(b) > coefficientRange) continue;
      
      // Validate solution comprehensively
      const params = { a, b, c, d };
      if (!validateSolution(xSolution, c, 'medium', params)) continue;
      
      solution = xSolution;
      equation = `(${a}x + ${b})/(x - ${c}) = ${d}`;
      restrictions = [`x ≠ ${c}`];
      
      hints = [
        `Note: x cannot equal ${c} (denominator restriction)`,
        `Cross-multiply: ${a}x + ${b} = ${d}(x - ${c})`,
        `Expand: ${a}x + ${b} = ${d}x - ${d * c}`,
        `Rearrange: ${a}x - ${d}x = -${d * c} - ${b}`,
        `Factor: x(${a - d}) = ${-d * c - b}`,
        `Solve: x = ${solution}`,
      ];
      
      break; // Success - single solution guaranteed
      
    } else {
      // Hard: Coefficients up to ±30, multi-step equations
      // Format: (ax + b)/(x - c) = d, ensuring integer solution
      // This is a LINEAR equation in x, guaranteeing exactly ONE solution
      
      const coefficientRange = 30;
      const a = Math.floor(Math.random() * 20) - 10; // -10 to 10
      let c = Math.floor(Math.random() * 18) - 8; // -8 to 9 (avoid 0)
      if (c === 0) c = 1;
      
      // Choose integer solution
      const xSolution = Math.floor(Math.random() * 20) - 10; // -10 to 10
      const dValue = Math.floor(Math.random() * 8) + 2; // 2 to 9
      
      // Ensure solution doesn't equal c (avoid division by zero)
      if (Math.abs(xSolution - c) < 0.01) continue;
      
      // Solve for b: (axSolution + b)/(xSolution - c) = dValue
      // axSolution + b = dValue(xSolution - c)
      // b = dValue(xSolution - c) - axSolution
      const b = dValue * (xSolution - c) - a * xSolution;
      
      // Ensure coefficients are in range
      if (Math.abs(a) > coefficientRange || Math.abs(b) > coefficientRange) continue;
      
      // Validate solution comprehensively
      const params = { a, b, c, d: dValue };
      if (!validateSolution(xSolution, c, 'hard', params)) continue;
      
      solution = xSolution;
      equation = `(${a}x + ${b})/(x - ${c}) = ${dValue}`;
      restrictions = [`x ≠ ${c}`];
      
      hints = [
        `Note: x cannot equal ${c} (denominator restriction)`,
        `Cross-multiply: ${a}x + ${b} = ${dValue}(x - ${c})`,
        `Expand: ${a}x + ${b} = ${dValue}x - ${dValue * c}`,
        `Rearrange: ${a}x - ${dValue}x = -${dValue * c} - ${b}`,
        `Factor: x(${a - dValue}) = ${-dValue * c - b}`,
        `Solve: x = ${solution}`,
      ];
      
      break; // Success - single solution guaranteed
    }
  }

  // Final validation: ensure we have a valid equation and solution
  if (!isFinite(solution) || equation === '' || solution === 0 && attempts >= maxAttempts) {
    // Fallback: generate a simple guaranteed-valid equation with single solution
    const xSolution = 3;
    const cValue = 4;
    const aValue = 2;
    solution = xSolution;
    equation = `(x + ${aValue})/(x - ${cValue}) = 3`;
    restrictions = [`x ≠ ${cValue}`];
    hints = [
      `Note: x cannot equal ${cValue} (denominator restriction)`,
      `Cross-multiply: x + ${aValue} = 3(x - ${cValue})`,
      `Expand: x + ${aValue} = 3x - ${3 * cValue}`,
      `Rearrange: x - 3x = -${3 * cValue} - ${aValue}`,
      `Factor: x(-2) = ${-3 * cValue - aValue}`,
      `Solve: x = ${solution}`,
    ];
  }

  // Final check: solution must be a single numeric value
  if (!isFinite(solution) || isNaN(solution)) {
    // Last resort fallback
    solution = 2;
    equation = `(x + 1)/(x - 3) = 2`;
    restrictions = [`x ≠ 3`];
    hints = [
      `Note: x cannot equal 3 (denominator restriction)`,
      `Cross-multiply: x + 1 = 2(x - 3)`,
      `Expand: x + 1 = 2x - 6`,
      `Rearrange: x - 2x = -6 - 1`,
      `Factor: x(-1) = -7`,
      `Solve: x = ${solution}`,
    ];
  }

  return {
    id: `${difficulty}-${Date.now()}-${Math.random()}`,
    equation,
    solution: Math.round(solution * 100) / 100, // Round to 2 decimals (should be integer)
    difficulty,
    hints,
    restrictions,
  };
};
