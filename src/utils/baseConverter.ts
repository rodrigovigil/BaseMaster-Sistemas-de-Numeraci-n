import {
  ConversionExplanation,
  DirectGroupStep,
  DivisionStep,
  MultiplicationStep,
  PolynomialTerm,
  Question,
  ConversionCategory,
  DifficultyLevel
} from '../types';

export const DIGITS_STRING = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function getCharValue(char: string): number {
  const upper = char.toUpperCase();
  const idx = DIGITS_STRING.indexOf(upper);
  return idx;
}

export function getValueChar(val: number): string {
  if (val >= 0 && val < DIGITS_STRING.length) {
    return DIGITS_STRING[val];
  }
  return '?';
}

export function getValidCharsForBase(base: number): string[] {
  return DIGITS_STRING.slice(0, base).split('');
}

export function validateNumberInBase(numStr: string, base: number): { isValid: boolean; error?: string } {
  if (!numStr || numStr.trim() === '') {
    return { isValid: false, error: 'El número no puede estar vacío.' };
  }

  const clean = numStr.trim().toUpperCase();
  const parts = clean.split(/[.,]/);

  if (parts.length > 2) {
    return { isValid: false, error: 'El número solo puede tener un separador decimal (, o .).' };
  }

  const allowedChars = getValidCharsForBase(base);
  for (const part of parts) {
    for (const char of part) {
      if (!allowedChars.includes(char)) {
        return {
          isValid: false,
          error: `El símbolo "${char}" no es válido en base ${base}. En base ${base} solo se permiten: ${allowedChars.join(', ')}.`
        };
      }
    }
  }

  return { isValid: true };
}

// Convert string in base to decimal (returns number)
export function baseToDecimal(numStr: string, fromBase: number): number {
  const clean = numStr.trim().toUpperCase();
  const parts = clean.split(/[.,]/);
  const intPart = parts[0];
  const fracPart = parts[1] || '';

  let total = 0;
  // Integer part: d_n * b^n + ... + d_0 * b^0
  for (let i = 0; i < intPart.length; i++) {
    const power = intPart.length - 1 - i;
    const digitVal = getCharValue(intPart[i]);
    total += digitVal * Math.pow(fromBase, power);
  }

  // Fractional part: d_-1 * b^-1 + d_-2 * b^-2 ...
  for (let j = 0; j < fracPart.length; j++) {
    const power = -(j + 1);
    const digitVal = getCharValue(fracPart[j]);
    total += digitVal * Math.pow(fromBase, power);
  }

  return total;
}

// Convert decimal to string in target base
export function decimalToBase(decValue: number, toBase: number, maxFracPrecision = 6): string {
  if (isNaN(decValue)) return '0';
  const isNegative = decValue < 0;
  const absVal = Math.abs(decValue);

  let intVal = Math.floor(absVal);
  let fracVal = absVal - intVal;

  // Integer conversion by successive divisions
  let intResult = '';
  if (intVal === 0) {
    intResult = '0';
  } else {
    while (intVal > 0) {
      const rem = intVal % toBase;
      intResult = getValueChar(rem) + intResult;
      intVal = Math.floor(intVal / toBase);
    }
  }

  // Fractional conversion by successive multiplications
  let fracResult = '';
  if (fracVal > 0 && maxFracPrecision > 0) {
    let count = 0;
    while (fracVal > 0.00000001 && count < maxFracPrecision) {
      fracVal *= toBase;
      const digit = Math.floor(fracVal);
      fracResult += getValueChar(digit);
      fracVal -= digit;
      count++;
    }
  }

  const res = fracResult ? `${intResult},${fracResult}` : intResult;
  return isNegative ? `-${res}` : res;
}

// Convert from any base to any base directly
export function convertNumber(numStr: string, fromBase: number, toBase: number, maxFrac = 6): string {
  if (fromBase === toBase) return numStr.trim().toUpperCase();
  const dec = baseToDecimal(numStr, fromBase);
  return decimalToBase(dec, toBase, maxFrac);
}

// Check direct conversion (power relation, e.g. 2 -> 8, 2 -> 16, 8 -> 2, 16 -> 2, 4 -> 2, 2 -> 4)
export function checkDirectPassage(fromBase: number, toBase: number): {
  isApplicable: boolean;
  power?: number;
  direction?: 'from-power-to-base' | 'from-base-to-power' | 'between-powers';
  powerBase?: number;
} {
  // Check if both are powers of 2
  const isPowerOf2 = (n: number) => (n > 0) && (n & (n - 1)) === 0;
  
  if (isPowerOf2(fromBase) && isPowerOf2(toBase)) {
    const p1 = Math.round(Math.log2(fromBase));
    const p2 = Math.round(Math.log2(toBase));
    if (p1 === 1 && p2 > 1) {
      return { isApplicable: true, power: p2, direction: 'from-base-to-power', powerBase: 2 };
    } else if (p1 > 1 && p2 === 1) {
      return { isApplicable: true, power: p1, direction: 'from-power-to-base', powerBase: 2 };
    } else if (p1 > 1 && p2 > 1 && p1 !== p2) {
      return { isApplicable: true, power: p2, direction: 'between-powers', powerBase: 2 };
    }
  }

  // Check powers of 3 (e.g. Base 3 and Base 9)
  if ((fromBase === 3 && toBase === 9) || (fromBase === 9 && toBase === 3)) {
    return {
      isApplicable: true,
      power: 2,
      direction: fromBase === 3 ? 'from-base-to-power' : 'from-power-to-base',
      powerBase: 3
    };
  }

  return { isApplicable: false };
}

// Generate Detailed Step-by-Step Explanation
export function generateFullExplanation(
  numStr: string,
  fromBase: number,
  toBase: number
): ConversionExplanation {
  const clean = numStr.trim().toUpperCase();
  const parts = clean.split(/[.,]/);
  const intPart = parts[0] || '0';
  const fracPart = parts[1] || '';

  const notes: string[] = [];

  // Case 1: Convert to Decimal (Polynomial decomposition - TFN)
  if (toBase === 10) {
    const intTerms: PolynomialTerm[] = [];
    for (let i = 0; i < intPart.length; i++) {
      const power = intPart.length - 1 - i;
      const digit = intPart[i];
      const digitVal = getCharValue(digit);
      const termValue = digitVal * Math.pow(fromBase, power);
      intTerms.push({ digit, digitValue: digitVal, base: fromBase, power, termValue });
    }

    const fracTerms: PolynomialTerm[] = [];
    for (let j = 0; j < fracPart.length; j++) {
      const power = -(j + 1);
      const digit = fracPart[j];
      const digitVal = getCharValue(digit);
      const termValue = digitVal * Math.pow(fromBase, power);
      fracTerms.push({ digit, digitValue: digitVal, base: fromBase, power, termValue });
    }

    const decTotal = baseToDecimal(clean, fromBase);
    const sumTerms = [...intTerms, ...fracTerms].map(t => `${t.termValue}`).join(' + ');

    notes.push(`Aplicamos el Teorema Fundamental de la Numeración (TFN): N = Σ (dᵢ · bⁱ).`);
    notes.push(`Cada dígito se multiplica por la base ${fromBase} elevada a su posición.`);

    return {
      fromNumber: clean,
      fromBase,
      toNumber: decTotal.toString().replace('.', ','),
      toBase: 10,
      method: 'polynomial',
      polynomialSteps: {
        integerTerms: intTerms,
        fractionalTerms: fracTerms.length > 0 ? fracTerms : undefined,
        sumCalculation: `${sumTerms} = ${decTotal}`,
        intermediateDecimal: decTotal
      },
      notes
    };
  }

  // Case 2: Convert from Decimal to Another Base
  if (fromBase === 10) {
    const decVal = parseFloat(clean.replace(',', '.'));
    let intVal = Math.floor(decVal);
    let fracVal = decVal - intVal;

    const divisionSteps: DivisionStep[] = [];
    if (intVal === 0) {
      divisionSteps.push({
        dividend: 0,
        divisor: toBase,
        quotient: 0,
        remainder: 0,
        remainderSymbol: '0'
      });
    } else {
      while (intVal > 0) {
        const quot = Math.floor(intVal / toBase);
        const rem = intVal % toBase;
        divisionSteps.push({
          dividend: intVal,
          divisor: toBase,
          quotient: quot,
          remainder: rem,
          remainderSymbol: getValueChar(rem)
        });
        intVal = quot;
      }
    }

    const multiplicationSteps: MultiplicationStep[] = [];
    if (fracVal > 0) {
      let count = 0;
      let currFrac = fracVal;
      while (currFrac > 0.00000001 && count < 6) {
        const prod = currFrac * toBase;
        const intP = Math.floor(prod);
        const nextFrac = prod - intP;
        multiplicationSteps.push({
          fraction: currFrac,
          multiplier: toBase,
          result: prod,
          integerPart: intP,
          integerSymbol: getValueChar(intP),
          nextFraction: nextFrac
        });
        currFrac = nextFrac;
        count++;
      }
    }

    const targetStr = decimalToBase(decVal, toBase);
    notes.push(`Para la parte entera usamos el método de divisiones sucesivas por ${toBase}.`);
    notes.push(`Se anotan los restos de abajo hacia arriba (en orden inverso).`);
    if (multiplicationSteps.length > 0) {
      notes.push(`Para la parte decimal usamos multiplicaciones sucesivas por ${toBase}, tomando las partes enteras de arriba hacia abajo.`);
    }

    return {
      fromNumber: clean,
      fromBase: 10,
      toNumber: targetStr,
      toBase,
      method: 'divisions',
      divisionSteps,
      multiplicationSteps: multiplicationSteps.length > 0 ? multiplicationSteps : undefined,
      notes
    };
  }

  // Case 3: Direct Passage check (e.g. Bin <-> Oct, Bin <-> Hex, Hex <-> Oct via Bin)
  const directCheck = checkDirectPassage(fromBase, toBase);
  if (directCheck.isApplicable && directCheck.direction === 'from-base-to-power') {
    // e.g. Base 2 to Base 8 or Base 16
    const groupSize = directCheck.power!;
    // Pad integer part from right to left with leading zeros
    const padLen = (groupSize - (intPart.length % groupSize)) % groupSize;
    const paddedInt = '0'.repeat(padLen) + intPart;

    const groups: DirectGroupStep[] = [];
    for (let i = 0; i < paddedInt.length; i += groupSize) {
      const chunk = paddedInt.slice(i, i + groupSize);
      const val = parseInt(chunk, directCheck.powerBase || 2);
      groups.push({
        groupDigits: chunk,
        equivalentDigit: getValueChar(val),
        groupValue: val
      });
    }

    let fracGroups: DirectGroupStep[] | undefined;
    if (fracPart.length > 0) {
      fracGroups = [];
      const padFracLen = (groupSize - (fracPart.length % groupSize)) % groupSize;
      const paddedFrac = fracPart + '0'.repeat(padFracLen);
      for (let i = 0; i < paddedFrac.length; i += groupSize) {
        const chunk = paddedFrac.slice(i, i + groupSize);
        const val = parseInt(chunk, directCheck.powerBase || 2);
        fracGroups.push({
          groupDigits: chunk,
          equivalentDigit: getValueChar(val),
          groupValue: val
        });
      }
    }

    const result = convertNumber(clean, fromBase, toBase);
    notes.push(`Como ${toBase} = ${fromBase}^${groupSize}, aplicamos Pasaje Directo agrupando de a ${groupSize} dígitos.`);
    notes.push(`Parte entera: agrupamos de derecha a izquierda (completando ceros a la izquierda si es necesario).`);
    if (fracGroups) {
      notes.push(`Parte fraccionaria: agrupamos de izquierda a derecha (completando ceros a la derecha si es necesario).`);
    }

    return {
      fromNumber: clean,
      fromBase,
      toNumber: result,
      toBase,
      method: 'direct',
      directSteps: {
        groupSize,
        groups,
        fractionalGroups: fracGroups
      },
      notes
    };
  }

  if (directCheck.isApplicable && directCheck.direction === 'from-power-to-base') {
    // e.g. Base 8 or Base 16 to Base 2
    const groupSize = directCheck.power!;
    const groups: DirectGroupStep[] = [];
    for (const char of intPart) {
      const val = getCharValue(char);
      const binChunk = val.toString(directCheck.powerBase || 2).padStart(groupSize, '0');
      groups.push({
        groupDigits: binChunk,
        equivalentDigit: char,
        groupValue: val
      });
    }

    let fracGroups: DirectGroupStep[] | undefined;
    if (fracPart.length > 0) {
      fracGroups = [];
      for (const char of fracPart) {
        const val = getCharValue(char);
        const binChunk = val.toString(directCheck.powerBase || 2).padStart(groupSize, '0');
        fracGroups.push({
          groupDigits: binChunk,
          equivalentDigit: char,
          groupValue: val
        });
      }
    }

    const result = convertNumber(clean, fromBase, toBase);
    notes.push(`Cada dígito en base ${fromBase} se descompone exactamente en ${groupSize} dígitos de base ${toBase} (${fromBase} = ${toBase}^${groupSize}).`);

    return {
      fromNumber: clean,
      fromBase,
      toNumber: result,
      toBase,
      method: 'direct',
      directSteps: {
        groupSize,
        groups,
        fractionalGroups: fracGroups
      },
      notes
    };
  }

  // Case 4: General Base N to Base M (via Decimal)
  const intermediateDec = baseToDecimal(clean, fromBase);
  const targetStr = decimalToBase(intermediateDec, toBase);

  // Polynomial terms to get decimal
  const polyTerms: PolynomialTerm[] = [];
  for (let i = 0; i < intPart.length; i++) {
    const power = intPart.length - 1 - i;
    const digit = intPart[i];
    const digitVal = getCharValue(digit);
    polyTerms.push({ digit, digitValue: digitVal, base: fromBase, power, termValue: digitVal * Math.pow(fromBase, power) });
  }

  // Division steps from decimal to toBase
  let intDec = Math.floor(intermediateDec);
  const divSteps: DivisionStep[] = [];
  if (intDec === 0) {
    divSteps.push({ dividend: 0, divisor: toBase, quotient: 0, remainder: 0, remainderSymbol: '0' });
  } else {
    while (intDec > 0) {
      const q = Math.floor(intDec / toBase);
      const r = intDec % toBase;
      divSteps.push({
        dividend: intDec,
        divisor: toBase,
        quotient: q,
        remainder: r,
        remainderSymbol: getValueChar(r)
      });
      intDec = q;
    }
  }

  notes.push(`Paso 1: Convertimos ${clean}(base ${fromBase}) a base 10 mediante descomposición polinómica => ${intermediateDec}(10).`);
  notes.push(`Paso 2: Convertimos ${intermediateDec}(10) a base ${toBase} mediante divisiones sucesivas => ${targetStr}(${toBase}).`);

  return {
    fromNumber: clean,
    fromBase,
    toNumber: targetStr,
    toBase,
    method: 'combined',
    intermediateDecimal: {
      value: intermediateDec,
      polynomialTerms: polyTerms,
      toDivisionSteps: divSteps
    },
    notes
  };
}

// Helper to generate multiple choice options with plausible distractors
export function createMultipleChoiceOptions(
  correctAnswer: string,
  category: ConversionCategory,
  targetBase = 10
): string[] {
  const optionsSet = new Set<string>([correctAnswer]);
  
  if (category === 'equations') {
    const numVal = parseInt(correctAnswer, 10);
    const deltas = [-3, -2, -1, 1, 2, 3, 4];
    for (const d of deltas) {
      if (optionsSet.size >= 4) break;
      const candidate = numVal + d;
      if (candidate >= 2 && candidate <= 16) {
        optionsSet.add(candidate.toString());
      }
    }
  } else if (category === 'fractional') {
    // Generate fractional variations
    const parts = correctAnswer.split(',');
    const intPart = parts[0] || '0';
    const fracPart = parts[1] || '0';
    const numInt = parseInt(intPart, 10);

    const intDeltas = [-1, 1, 2, -2];
    for (const d of intDeltas) {
      if (optionsSet.size >= 4) break;
      const candInt = Math.max(0, isNaN(numInt) ? 1 : numInt + d);
      optionsSet.add(`${candInt},${fracPart}`);
    }
    // Change fractional slightly
    if (optionsSet.size < 4) {
      optionsSet.add(`${intPart},${fracPart.slice(0, -1) || '1'}`);
      optionsSet.add(`${intPart},${fracPart}1`);
      optionsSet.add(`${intPart},${(parseInt(fracPart, 10) || 5) + 2}`);
    }
  } else if (targetBase === 2) {
    // Binary distractors (bit flips, off by 1 bit, length mismatch)
    const len = correctAnswer.length;
    // Off by 1 decimal in binary
    try {
      const dec = parseInt(correctAnswer, 2);
      if (!isNaN(dec)) {
        if (dec > 1) optionsSet.add((dec - 1).toString(2));
        optionsSet.add((dec + 1).toString(2));
        optionsSet.add((dec + 2).toString(2));
      }
    } catch {
      // fallback
    }
    // Flip a bit
    for (let i = 0; i < len && optionsSet.size < 4; i++) {
      const flipped = correctAnswer.substring(0, i) + (correctAnswer[i] === '1' ? '0' : '1') + correctAnswer.substring(i + 1);
      if (flipped !== correctAnswer) optionsSet.add(flipped);
    }
  } else if (targetBase === 16) {
    // Hexadecimal distractors
    try {
      const dec = parseInt(correctAnswer, 16);
      if (!isNaN(dec)) {
        if (dec > 1) optionsSet.add((dec - 1).toString(16).toUpperCase());
        optionsSet.add((dec + 1).toString(16).toUpperCase());
        optionsSet.add((dec + 16).toString(16).toUpperCase());
      }
    } catch {
      // fallback
    }
  } else {
    // General numbers
    try {
      const dec = parseInt(correctAnswer, 10);
      if (!isNaN(dec)) {
        const deltas = [-10, 10, -1, 1, -2, 2, 5, -5];
        for (const d of deltas) {
          if (optionsSet.size >= 4) break;
          const cand = dec + d;
          if (cand >= 0) optionsSet.add(cand.toString());
        }
      }
    } catch {
      // fallback
    }
  }

  // Ensure 4 options
  let fallbackCounter = 1;
  while (optionsSet.size < 4) {
    optionsSet.add(`${correctAnswer}_${fallbackCounter++}`);
  }

  // Shuffle
  const arr = Array.from(optionsSet).slice(0, 4);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Generate dynamic questions for practice
export function generateRandomQuestion(category: ConversionCategory, difficulty: DifficultyLevel): Question {
  const id = `dyn-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const useMultipleChoice = Math.random() < 0.35; // 35% of generated questions are multiple choice
  
  if (category === 'dec-to-base') {
    let decVal: number;
    let targetBase: number;
    if (difficulty === 'easy') {
      decVal = Math.floor(Math.random() * 30) + 5;
      targetBase = [2, 8, 16][Math.floor(Math.random() * 3)];
    } else if (difficulty === 'medium') {
      decVal = Math.floor(Math.random() * 250) + 30;
      targetBase = [2, 3, 5, 7, 8, 16][Math.floor(Math.random() * 6)];
    } else {
      decVal = Math.floor(Math.random() * 2500) + 200;
      targetBase = [2, 4, 6, 7, 9, 11, 13, 16][Math.floor(Math.random() * 8)];
    }

    const answer = decimalToBase(decVal, targetBase);
    const explanation = generateFullExplanation(decVal.toString(), 10, targetBase);
    const options = useMultipleChoice ? createMultipleChoiceOptions(answer, 'dec-to-base', targetBase) : undefined;

    return {
      id,
      category,
      difficulty,
      title: `Conversión Aleatoria: Decimal a Base ${targetBase}`,
      prompt: `Convierta el número decimal ${decVal}₁₀ a base ${targetBase}:`,
      fromNumber: decVal.toString(),
      fromBase: 10,
      targetBase,
      correctAnswer: answer,
      options,
      type: useMultipleChoice ? 'multiple-choice' : 'free-input',
      source: 'Generador Aleatorio 🎲',
      explanation,
      hint: `Aplica divisiones sucesivas de ${decVal} entre ${targetBase}. El número final se compone leyendo los restos en orden inverso (del último cociente al primer resto).`
    };
  }

  if (category === 'base-to-dec') {
    let fromBase: number;
    let numStr: string;

    if (difficulty === 'easy') {
      fromBase = [2, 8, 16][Math.floor(Math.random() * 3)];
      const maxDec = fromBase === 2 ? 31 : 64;
      const dec = Math.floor(Math.random() * maxDec) + 5;
      numStr = decimalToBase(dec, fromBase);
    } else if (difficulty === 'medium') {
      fromBase = [2, 3, 5, 7, 8, 16][Math.floor(Math.random() * 6)];
      const dec = Math.floor(Math.random() * 300) + 25;
      numStr = decimalToBase(dec, fromBase);
    } else {
      fromBase = [3, 4, 6, 7, 11, 13, 16][Math.floor(Math.random() * 7)];
      const dec = Math.floor(Math.random() * 1500) + 100;
      numStr = decimalToBase(dec, fromBase);
    }

    const correctDec = baseToDecimal(numStr, fromBase).toString();
    const explanation = generateFullExplanation(numStr, fromBase, 10);
    const options = useMultipleChoice ? createMultipleChoiceOptions(correctDec, 'base-to-dec', 10) : undefined;

    return {
      id,
      category,
      difficulty,
      title: `Conversión Aleatoria: Base ${fromBase} a Decimal (TFN)`,
      prompt: `Convierta el número ${numStr}(${fromBase}) al sistema decimal (base 10):`,
      fromNumber: numStr,
      fromBase,
      targetBase: 10,
      correctAnswer: correctDec,
      options,
      type: useMultipleChoice ? 'multiple-choice' : 'free-input',
      source: 'Generador Aleatorio 🎲',
      explanation,
      hint: `Aplica el Teorema Fundamental de la Numeración: multiplica cada dígito por ${fromBase} elevado a su posición (de derecha a izquierda iniciando en 0).`
    };
  }

  if (category === 'direct-passage') {
    // Bin <-> Oct or Bin <-> Hex or Bin <-> Base 4
    const isBinToPower = Math.random() > 0.5;
    const targetBase = [4, 8, 16][Math.floor(Math.random() * 3)];
    const bitsGroup = targetBase === 4 ? 2 : targetBase === 8 ? 3 : 4;
    const numGroups = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 4;

    let binStr = '';
    for (let i = 0; i < numGroups * bitsGroup; i++) {
      binStr += Math.random() > 0.5 ? '1' : '0';
    }
    if (binStr.startsWith('0')) binStr = '1' + binStr.slice(1);

    if (isBinToPower) {
      const ans = convertNumber(binStr, 2, targetBase);
      const explanation = generateFullExplanation(binStr, 2, targetBase);
      const options = useMultipleChoice ? createMultipleChoiceOptions(ans, 'direct-passage', targetBase) : undefined;
      return {
        id,
        category,
        difficulty,
        title: `Pasaje Directo: Binario a Base ${targetBase}`,
        prompt: `Utilizando pasaje directo por agrupación de bits, convierta el binario ${binStr}₂ a base ${targetBase}:`,
        fromNumber: binStr,
        fromBase: 2,
        targetBase,
        correctAnswer: ans,
        options,
        type: useMultipleChoice ? 'multiple-choice' : 'free-input',
        source: 'Generador Aleatorio 🎲',
        explanation,
        hint: `Como ${targetBase} = 2^${bitsGroup}, agrupa los bits de derecha a izquierda en bloques de ${bitsGroup} dígitos y reemplaza cada bloque por su dígito equivalente.`
      };
    } else {
      const hexaOrOct = convertNumber(binStr, 2, targetBase);
      const ans = binStr;
      const explanation = generateFullExplanation(hexaOrOct, targetBase, 2);
      const options = useMultipleChoice ? createMultipleChoiceOptions(ans, 'direct-passage', 2) : undefined;
      return {
        id,
        category,
        difficulty,
        title: `Pasaje Directo: Base ${targetBase} a Binario`,
        prompt: `Utilizando pasaje directo, convierta el número ${hexaOrOct}(${targetBase}) a binario (base 2):`,
        fromNumber: hexaOrOct,
        fromBase: targetBase,
        targetBase: 2,
        correctAnswer: ans,
        options,
        type: useMultipleChoice ? 'multiple-choice' : 'free-input',
        source: 'Generador Aleatorio 🎲',
        explanation,
        hint: `Reemplaza cada dígito de base ${targetBase} por su equivalente de exactamente ${bitsGroup} bits binarios.`
      };
    }
  }

  if (category === 'equations') {
    // Generate an unknown base X equation: e.g. Term1(B1) + TermX(X) = Term2(B2) OR FF(16) - A1(X) = ...
    const possibleBases = [3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 16];
    const unknownBase = possibleBases[Math.floor(Math.random() * possibleBases.length)];
    
    // Choose a 2-digit number in base X: d1*X + d0
    const maxD1 = Math.min(unknownBase - 1, 3);
    const d1 = Math.floor(Math.random() * maxD1) + 1;
    const d0 = Math.floor(Math.random() * (unknownBase - 1));
    const termXStr = getValueChar(d1) + getValueChar(d0);
    const termXDecimal = d1 * unknownBase + d0;

    // Pick known base B1 and B2
    const otherBases = [4, 5, 6, 7, 8, 9, 10, 16].filter((b) => b !== unknownBase);
    const b1 = otherBases[Math.floor(Math.random() * otherBases.length)];
    let b2 = otherBases[Math.floor(Math.random() * otherBases.length)];
    while (b2 === b1) {
      b2 = otherBases[Math.floor(Math.random() * otherBases.length)];
    }

    const isAddition = Math.random() > 0.4;
    let t1Dec: number;
    let t2Dec: number;
    let promptStr = '';
    let explanationStr = '';

    if (isAddition) {
      t1Dec = Math.floor(Math.random() * 40) + 10;
      t2Dec = t1Dec + termXDecimal;
      const t1Str = decimalToBase(t1Dec, b1);
      const t2Str = decimalToBase(t2Dec, b2);

      promptStr = `Encontrar el valor de la incógnita X para que se cumpla la igualdad:\n${t1Str}₍${b1}₎ + ${termXStr}₍X₎ = ${t2Str}₍${b2}₎`;
      explanationStr = `Paso 1: Convertir términos conocidos a base decimal (10):\n• ${t1Str}(${b1}) = ${t1Dec}(10)\n• ${t2Str}(${b2}) = ${t2Dec}(10)\n\nPaso 2: Plantear la ecuación en decimal:\n${t1Dec} + ${termXStr}(X) = ${t2Dec}\n${termXStr}(X) = ${t2Dec} - ${t1Dec} = ${termXDecimal}(10)\n\nPaso 3: Expresar ${termXStr}(X) según TFN:\n${d1}·X + ${d0} = ${termXDecimal}\n${d1}X = ${termXDecimal - d0}\nX = ${(termXDecimal - d0) / d1} = ${unknownBase}`;
    } else {
      t1Dec = termXDecimal + (Math.floor(Math.random() * 40) + 15);
      t2Dec = t1Dec - termXDecimal;
      const t1Str = decimalToBase(t1Dec, b1);
      const t2Str = decimalToBase(t2Dec, b2);

      promptStr = `Encontrar el valor de la incógnita X para que se cumpla la igualdad:\n${t1Str}₍${b1}₎ - ${termXStr}₍X₎ = ${t2Str}₍${b2}₎`;
      explanationStr = `Paso 1: Convertir términos conocidos a base decimal (10):\n• ${t1Str}(${b1}) = ${t1Dec}(10)\n• ${t2Str}(${b2}) = ${t2Dec}(10)\n\nPaso 2: Despejar el término con incógnita:\n${t1Dec} - ${termXStr}(X) = ${t2Dec}\n${termXStr}(X) = ${t1Dec} - ${t2Dec} = ${termXDecimal}(10)\n\nPaso 3: Resolver para X:\n${d1}·X + ${d0} = ${termXDecimal}\n${d1}X = ${termXDecimal - d0}\nX = ${unknownBase}`;
    }

    const options = createMultipleChoiceOptions(unknownBase.toString(), 'equations', 10);

    return {
      id,
      category: 'equations',
      difficulty: 'hard',
      title: `Ecuación Aleatoria de Base X`,
      prompt: promptStr,
      correctAnswer: unknownBase.toString(),
      options,
      type: 'multiple-choice',
      source: 'Generador Aleatorio 🎲',
      explanation: explanationStr,
      hint: `Convierte los números de bases conocidas a base 10 (decimal). Luego plantea la ecuación lineal con el término incógnita ${d1}·X + ${d0} = (decimal).`
    };
  }

  if (category === 'fractional') {
    // Generate fractional conversion (Decimal <-> Binary/Octal/Hex)
    const cleanFractions = [
      { val: 0.5, bin: '1', oct: '4', hex: '8', decStr: '5' },
      { val: 0.25, bin: '01', oct: '2', hex: '4', decStr: '25' },
      { val: 0.75, bin: '11', oct: '6', hex: 'C', decStr: '75' },
      { val: 0.125, bin: '001', oct: '1', hex: '2', decStr: '125' },
      { val: 0.375, bin: '011', oct: '3', hex: '6', decStr: '375' },
      { val: 0.625, bin: '101', oct: '5', hex: 'A', decStr: '625' },
      { val: 0.875, bin: '111', oct: '7', hex: 'E', decStr: '875' },
      { val: 0.0625, bin: '0001', oct: '04', hex: '1', decStr: '0625' }
    ];

    const fracObj = cleanFractions[Math.floor(Math.random() * cleanFractions.length)];
    const intDec = Math.floor(Math.random() * 50) + 3;
    const targetBase = [2, 8, 16][Math.floor(Math.random() * 3)];
    const isDecToTarget = Math.random() > 0.4;

    const fullDecStr = `${intDec},${fracObj.decStr}`;
    const intTarget = decimalToBase(intDec, targetBase);
    const fracTarget = targetBase === 2 ? fracObj.bin : targetBase === 8 ? fracObj.oct : fracObj.hex;
    const fullTargetStr = `${intTarget},${fracTarget}`;

    if (isDecToTarget) {
      const explanation = generateFullExplanation(fullDecStr, 10, targetBase);
      const options = useMultipleChoice ? createMultipleChoiceOptions(fullTargetStr, 'fractional', targetBase) : undefined;
      return {
        id,
        category: 'fractional',
        difficulty: 'medium',
        title: `Fraccionario Aleatorio: Decimal a Base ${targetBase}`,
        prompt: `Convierta el número con coma ${fullDecStr}₁₀ a base ${targetBase}:`,
        fromNumber: fullDecStr,
        fromBase: 10,
        targetBase,
        correctAnswer: fullTargetStr,
        options,
        type: useMultipleChoice ? 'multiple-choice' : 'free-input',
        source: 'Generador Aleatorio 🎲',
        explanation,
        hint: `Convierte la parte entera (${intDec}) por divisiones sucesivas por ${targetBase}. Convierte la parte fraccionaria (0,${fracObj.decStr}) mediante multiplicaciones sucesivas por ${targetBase}.`
      };
    } else {
      const explanation = generateFullExplanation(fullTargetStr, targetBase, 10);
      const options = useMultipleChoice ? createMultipleChoiceOptions(fullDecStr, 'fractional', 10) : undefined;
      return {
        id,
        category: 'fractional',
        difficulty: 'medium',
        title: `Fraccionario Aleatorio: Base ${targetBase} a Decimal`,
        prompt: `Convierta el número fraccionario ${fullTargetStr}(${targetBase}) al sistema decimal (base 10):`,
        fromNumber: fullTargetStr,
        fromBase: targetBase,
        targetBase: 10,
        correctAnswer: fullDecStr,
        options,
        type: useMultipleChoice ? 'multiple-choice' : 'free-input',
        source: 'Generador Aleatorio 🎲',
        explanation,
        hint: `Aplica TFN con potencias negativas para la parte después de la coma: d₋₁·${targetBase}⁻¹ + d₋₂·${targetBase}⁻²...`
      };
    }
  }

  // Default: Base N to Base M
  const bases = [3, 4, 5, 6, 7, 8, 9, 12, 16];
  const fromBase = bases[Math.floor(Math.random() * bases.length)];
  let toBase = bases[Math.floor(Math.random() * bases.length)];
  while (toBase === fromBase) {
    toBase = bases[Math.floor(Math.random() * bases.length)];
  }

  const decVal = Math.floor(Math.random() * (difficulty === 'easy' ? 40 : 250)) + 15;
  const numStr = decimalToBase(decVal, fromBase);
  const correctAns = decimalToBase(decVal, toBase);
  const explanation = generateFullExplanation(numStr, fromBase, toBase);
  const options = useMultipleChoice ? createMultipleChoiceOptions(correctAns, 'base-to-base', toBase) : undefined;

  return {
    id,
    category: 'base-to-base',
    difficulty,
    title: `Conversión Aleatoria: Base ${fromBase} a Base ${toBase}`,
    prompt: `Transforme el número ${numStr}(${fromBase}) a su equivalente en base ${toBase}:`,
    fromNumber: numStr,
    fromBase,
    targetBase: toBase,
    correctAnswer: correctAns,
    options,
    type: useMultipleChoice ? 'multiple-choice' : 'free-input',
    source: 'Generador Aleatorio 🎲',
    explanation,
    hint: `1. Pasa ${numStr}(${fromBase}) a decimal por descomposición polinómica. 2. Pasa el resultado decimal a base ${toBase} por divisiones sucesivas.`
  };
}
