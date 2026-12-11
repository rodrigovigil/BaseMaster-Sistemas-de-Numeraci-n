import React, { createContext, useContext, useEffect, useState } from 'react';
import { Achievement, ConversionCategory, QuizHistoryItem, UserProgress } from '../types';

const STORAGE_KEY = 'basemaster_user_progress_v1';

const INITIAL_PROGRESS: UserProgress = {
  xp: 0,
  level: 1,
  levelTitle: 'Novato Binario',
  currentStreak: 0,
  bestStreak: 0,
  lastActiveDate: '',
  totalAnswered: 0,
  totalCorrect: 0,
  categoryStats: {
    'dec-to-base': { answered: 0, correct: 0, masteryPercentage: 0 },
    'base-to-dec': { answered: 0, correct: 0, masteryPercentage: 0 },
    'base-to-base': { answered: 0, correct: 0, masteryPercentage: 0 },
    'direct-passage': { answered: 0, correct: 0, masteryPercentage: 0 },
    'equations': { answered: 0, correct: 0, masteryPercentage: 0 },
    'fractional': { answered: 0, correct: 0, masteryPercentage: 0 }
  },
  completedQuestionIds: [],
  unlockedAchievements: [],
  history: []
};

const LEVELS = [
  { level: 1, xpRequired: 0, title: 'Novato Binario' },
  { level: 2, xpRequired: 80, title: 'Iniciado en Octal' },
  { level: 3, xpRequired: 200, title: 'Explorador Decimal' },
  { level: 4, xpRequired: 400, title: 'Hábil en Hexadecimal' },
  { level: 5, xpRequired: 700, title: 'Maestro del TFN' },
  { level: 6, xpRequired: 1100, title: 'Especialista en Pasaje Directo' },
  { level: 7, xpRequired: 1600, title: 'Despejador de Incógnitas' },
  { level: 8, xpRequired: 2300, title: 'Virtuoso Polibase' },
  { level: 9, xpRequired: 3200, title: 'Ingeniero de Sistemas de Numeración' },
  { level: 10, xpRequired: 4500, title: 'Gran Arquitecto de Computadoras' }
];

export const ACHIEVEMENTS_LIST: Achievement[] = [
  {
    id: 'first_correct',
    title: 'Primer Bit Acertado',
    description: 'Resuelve tu primer ejercicio de cambio de base correctamente.',
    icon: 'Zap',
    category: 'general',
    condition: (p) => p.totalCorrect >= 1
  },
  {
    id: 'streak_5',
    title: 'Racha Imparable',
    description: 'Consigue una racha de 5 respuestas correctas consecutivas.',
    icon: 'Flame',
    category: 'streak',
    condition: (p) => p.currentStreak >= 5
  },
  {
    id: 'streak_10',
    title: 'Mente Binaria Perfecta',
    description: 'Alcanza una racha de 10 respuestas correctas seguidas.',
    icon: 'Sparkles',
    category: 'streak',
    condition: (p) => p.currentStreak >= 10
  },
  {
    id: 'tfn_master',
    title: 'Discípulo del TFN',
    description: 'Resuelve 5 conversiones de cualquier base a decimal.',
    icon: 'Binary',
    category: 'mastery',
    condition: (p) => p.categoryStats['base-to-dec'].correct >= 5
  },
  {
    id: 'division_champ',
    title: 'Rey de las Divisiones',
    description: 'Resuelve 5 conversiones de decimal a otras bases.',
    icon: 'Divide',
    category: 'mastery',
    condition: (p) => p.categoryStats['dec-to-base'].correct >= 5
  },
  {
    id: 'direct_wizard',
    title: 'Agrupador Experto',
    description: 'Domina el pasaje directo con 5 aciertos entre potencias de 2.',
    icon: 'Layers',
    category: 'mastery',
    condition: (p) => p.categoryStats['direct-passage'].correct >= 5
  },
  {
    id: 'equation_solver',
    title: 'Detective de Bases X',
    description: 'Resuelve al menos 2 ecuaciones con bases desconocidas.',
    icon: 'HelpCircle',
    category: 'utn_special',
    condition: (p) => p.categoryStats['equations'].correct >= 2
  },
  {
    id: 'polymath',
    title: 'Gran Políglota de Bases',
    description: 'Resuelve al menos 2 ejercicios en cada una de las 6 categorías.',
    icon: 'Award',
    category: 'mastery',
    condition: (p) => Object.values(p.categoryStats).every(cat => cat.correct >= 2)
  },
  {
    id: 'utn_veteran',
    title: 'Aspirante UTN Aprobado',
    description: 'Alcanza el Nivel 5 con más de 700 XP acumulados.',
    icon: 'GraduationCap',
    category: 'general',
    condition: (p) => p.xp >= 700
  }
];

interface ProgressContextType {
  progress: UserProgress;
  recordAnswer: (data: {
    questionId: string;
    category: ConversionCategory;
    isCorrect: boolean;
    userAnswer: string;
    correctAnswer: string;
    timeSpentSeconds: number;
    difficultyBonus?: number;
  }) => { xpEarned: number; newAchievements: Achievement[]; leveledUp: boolean; newLevelTitle?: string };
  resetProgress: () => void;
  exportProgressJSON: () => string;
  importProgressJSON: (jsonStr: string) => boolean;
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return INITIAL_PROGRESS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }
  }, [progress]);

  const recordAnswer = (data: {
    questionId: string;
    category: ConversionCategory;
    isCorrect: boolean;
    userAnswer: string;
    correctAnswer: string;
    timeSpentSeconds: number;
    difficultyBonus?: number;
  }) => {
    const today = new Date().toISOString().split('T')[0];
    const prevLevel = progress.level;

    // Calculate XP
    let xpGain = 0;
    if (data.isCorrect) {
      const baseXP = 30;
      const streakBonus = Math.min(progress.currentStreak * 5, 25);
      const diffBonus = data.difficultyBonus || 10;
      xpGain = baseXP + streakBonus + diffBonus;
    } else {
      xpGain = 5; // Participation consolation XP
    }

    const newStreak = data.isCorrect ? progress.currentStreak + 1 : 0;
    const newBestStreak = Math.max(newStreak, progress.bestStreak);
    const newXp = progress.xp + xpGain;

    // Determine new level
    let currentLevelObj = LEVELS[0];
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (newXp >= LEVELS[i].xpRequired) {
        currentLevelObj = LEVELS[i];
        break;
      }
    }
    const newLevel = currentLevelObj.level;
    const leveledUp = newLevel > prevLevel;

    // Update Category Stats
    const prevCat = progress.categoryStats[data.category] || { answered: 0, correct: 0, masteryPercentage: 0 };
    const newCatAnswered = prevCat.answered + 1;
    const newCatCorrect = prevCat.correct + (data.isCorrect ? 1 : 0);
    const newCatMastery = Math.min(100, Math.round((newCatCorrect / Math.max(1, newCatAnswered)) * 100));

    const updatedCategoryStats = {
      ...progress.categoryStats,
      [data.category]: {
        answered: newCatAnswered,
        correct: newCatCorrect,
        masteryPercentage: newCatMastery
      }
    };

    // Completed IDs
    const updatedCompletedIds = progress.completedQuestionIds.includes(data.questionId)
      ? progress.completedQuestionIds
      : data.isCorrect ? [...progress.completedQuestionIds, data.questionId] : progress.completedQuestionIds;

    // History Item
    const historyItem: QuizHistoryItem = {
      id: `hist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: Date.now(),
      questionId: data.questionId,
      category: data.category,
      wasCorrect: data.isCorrect,
      userAnswer: data.userAnswer,
      correctAnswer: data.correctAnswer,
      timeSpentSeconds: data.timeSpentSeconds
    };

    // Candidate progress for checking achievements
    const candidateProgress: UserProgress = {
      ...progress,
      xp: newXp,
      level: newLevel,
      levelTitle: currentLevelObj.title,
      currentStreak: newStreak,
      bestStreak: newBestStreak,
      lastActiveDate: today,
      totalAnswered: progress.totalAnswered + 1,
      totalCorrect: progress.totalCorrect + (data.isCorrect ? 1 : 0),
      categoryStats: updatedCategoryStats,
      completedQuestionIds: updatedCompletedIds,
      history: [historyItem, ...progress.history.slice(0, 99)]
    };

    // Check newly unlocked achievements
    const newlyUnlocked: Achievement[] = [];
    const updatedAchievements = [...progress.unlockedAchievements];

    ACHIEVEMENTS_LIST.forEach((ach) => {
      if (!updatedAchievements.includes(ach.id) && ach.condition(candidateProgress)) {
        updatedAchievements.push(ach.id);
        newlyUnlocked.push(ach);
      }
    });

    candidateProgress.unlockedAchievements = updatedAchievements;
    setProgress(candidateProgress);

    return {
      xpEarned: xpGain,
      newAchievements: newlyUnlocked,
      leveledUp,
      newLevelTitle: currentLevelObj.title
    };
  };

  const resetProgress = () => {
    setProgress(INITIAL_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const exportProgressJSON = () => {
    return JSON.stringify(progress, null, 2);
  };

  const importProgressJSON = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (typeof parsed.xp === 'number' && parsed.categoryStats) {
        setProgress(parsed);
        return true;
      }
    } catch {
      // Invalid
    }
    return false;
  };

  return (
    <ProgressContext.Provider
      value={{
        progress,
        recordAnswer,
        resetProgress,
        exportProgressJSON,
        importProgressJSON
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
};
