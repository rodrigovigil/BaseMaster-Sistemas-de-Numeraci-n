export type BaseNumber = string;

export type ConversionCategory = 
  | 'dec-to-base'
  | 'base-to-dec'
  | 'base-to-base'
  | 'direct-passage'
  | 'equations'
  | 'fractional';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

export interface DivisionStep {
  dividend: number;
  divisor: number;
  quotient: number;
  remainder: number;
  remainderSymbol: string;
}

export interface MultiplicationStep {
  fraction: number;
  multiplier: number;
  result: number;
  integerPart: number;
  integerSymbol: string;
  nextFraction: number;
}

export interface PolynomialTerm {
  digit: string;
  digitValue: number;
  base: number;
  power: number;
  termValue: number;
}

export interface DirectGroupStep {
  groupDigits: string;
  equivalentDigit: string;
  groupValue: number;
}

export interface ConversionExplanation {
  fromNumber: string;
  fromBase: number;
  toNumber: string;
  toBase: number;
  method: 'polynomial' | 'divisions' | 'direct' | 'combined' | 'equation';
  polynomialSteps?: {
    integerTerms: PolynomialTerm[];
    fractionalTerms?: PolynomialTerm[];
    sumCalculation: string;
    intermediateDecimal: number;
  };
  divisionSteps?: DivisionStep[];
  multiplicationSteps?: MultiplicationStep[];
  directSteps?: {
    groupSize: number;
    groups: DirectGroupStep[];
    fractionalGroups?: DirectGroupStep[];
  };
  intermediateDecimal?: {
    value: number;
    polynomialTerms: PolynomialTerm[];
    toDivisionSteps: DivisionStep[];
  };
  equationSteps?: {
    originalEquation: string;
    decimalEquation: string;
    resolvedBase: number;
    explanation: string;
  };
  notes: string[];
}

export interface Question {
  id: string;
  category: ConversionCategory;
  difficulty: DifficultyLevel;
  title: string;
  prompt: string;
  fromNumber?: string;
  fromBase?: number;
  targetBase?: number;
  correctAnswer: string;
  options?: string[]; // For multiple choice
  type: 'multiple-choice' | 'free-input' | 'equation-solve' | 'step-interactive';
  explanation: ConversionExplanation | string;
  hint?: string;
  source?: string; // e.g. "UTN Guía Ejercicio 1"
}

export interface UserProgress {
  xp: number;
  level: number;
  levelTitle: string;
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string;
  totalAnswered: number;
  totalCorrect: number;
  categoryStats: Record<ConversionCategory, {
    answered: number;
    correct: number;
    masteryPercentage: number;
  }>;
  completedQuestionIds: string[];
  unlockedAchievements: string[];
  history: QuizHistoryItem[];
}

export interface QuizHistoryItem {
  id: string;
  timestamp: number;
  questionId: string;
  category: ConversionCategory;
  wasCorrect: boolean;
  userAnswer: string;
  correctAnswer: string;
  timeSpentSeconds: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'general' | 'streak' | 'mastery' | 'utn_special';
  unlockedAt?: string;
  condition: (progress: UserProgress) => boolean;
}
