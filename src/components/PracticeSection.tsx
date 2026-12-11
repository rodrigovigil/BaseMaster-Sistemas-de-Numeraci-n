import React, { useState, useMemo, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Brain,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Award,
  Zap,
  PenTool,
  Clock,
  Eye,
  SlidersHorizontal,
  Flame
} from 'lucide-react';
import { CURATED_QUESTIONS } from '../data/questionsData';
import { ConversionCategory, DifficultyLevel, Question } from '../types';
import { useProgress } from '../context/ProgressContext';
import { generateRandomQuestion, validateNumberInBase } from '../utils/baseConverter';
import { VirtualKeyboard } from './VirtualKeyboard';
import { StepByStepVisualizer } from './StepByStepVisualizer';
import { Scratchpad } from './Scratchpad';

export const PracticeSection: React.FC = () => {
  const { progress, recordAnswer } = useProgress();

  // Filters & Modes
  const [selectedCategory, setSelectedCategory] = useState<ConversionCategory | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'all'>('all');
  const [mode, setMode] = useState<'curated' | 'mixed' | 'infinite'>('mixed');

  // Active question state
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [dynamicQuestion, setDynamicQuestion] = useState<Question | null>(null);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);
  const [timeSpent, setTimeSpent] = useState<number>(0);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState<boolean>(false);
  const [lastXP, setLastXP] = useState<number | null>(null);
  const [levelUpMessage, setLevelUpMessage] = useState<string | null>(null);

  // Timer tick
  useEffect(() => {
    if (isAnswered) return;
    const interval = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isAnswered, currentIndex, dynamicQuestion]);

  // Filter curated pool
  const filteredQuestions = useMemo(() => {
    return CURATED_QUESTIONS.filter((q) => {
      const matchCat = selectedCategory === 'all' || q.category === selectedCategory;
      const matchDiff = selectedDifficulty === 'all' || q.difficulty === selectedDifficulty;
      return matchCat && matchDiff;
    });
  }, [selectedCategory, selectedDifficulty]);

  // Current active question
  const currentQuestion: Question = useMemo(() => {
    if (mode === 'infinite' || (mode === 'mixed' && dynamicQuestion)) {
      if (!dynamicQuestion) {
        const cat = selectedCategory === 'all' ? (['dec-to-base', 'base-to-dec', 'base-to-base', 'direct-passage', 'equations', 'fractional'][Math.floor(Math.random() * 6)] as ConversionCategory) : selectedCategory;
        const diff = selectedDifficulty === 'all' ? 'medium' : selectedDifficulty;
        const generated = generateRandomQuestion(cat, diff);
        return generated;
      }
      return dynamicQuestion;
    }

    if (filteredQuestions.length === 0) {
      if (dynamicQuestion) return dynamicQuestion;
      const cat = selectedCategory === 'all' ? 'dec-to-base' : selectedCategory;
      const diff = selectedDifficulty === 'all' ? 'medium' : selectedDifficulty;
      return generateRandomQuestion(cat, diff);
    }
    const safeIdx = Math.min(currentIndex, filteredQuestions.length - 1);
    return filteredQuestions[safeIdx];
  }, [mode, dynamicQuestion, filteredQuestions, currentIndex, selectedCategory, selectedDifficulty]);

  // Reset answer states when question changes
  const resetQuestionState = () => {
    setUserAnswer('');
    setIsAnswered(false);
    setIsCorrect(false);
    setShowHint(false);
    setShowExplanation(false);
    setTimeSpent(0);
    setLastXP(null);
    setLevelUpMessage(null);
  };

  const generateRandomNow = () => {
    resetQuestionState();
    const categories: ConversionCategory[] = ['dec-to-base', 'base-to-dec', 'base-to-base', 'direct-passage', 'equations', 'fractional'];
    const cat = selectedCategory === 'all' ? categories[Math.floor(Math.random() * categories.length)] : selectedCategory;
    const diff = selectedDifficulty === 'all' ? (['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)] as DifficultyLevel) : selectedDifficulty;
    setDynamicQuestion(generateRandomQuestion(cat, diff));
  };

  const handleNextQuestion = () => {
    resetQuestionState();
    if (mode === 'infinite') {
      const categories: ConversionCategory[] = ['dec-to-base', 'base-to-dec', 'base-to-base', 'direct-passage', 'equations', 'fractional'];
      const cat = selectedCategory === 'all' ? categories[Math.floor(Math.random() * categories.length)] : selectedCategory;
      const diff = selectedDifficulty === 'all' ? 'medium' : selectedDifficulty;
      setDynamicQuestion(generateRandomQuestion(cat, diff));
    } else if (mode === 'mixed') {
      // In mixed mode: 50% chance of curated question, 50% chance of random dynamic question
      const pickRandom = Math.random() > 0.5 || filteredQuestions.length === 0;
      if (pickRandom) {
        const categories: ConversionCategory[] = ['dec-to-base', 'base-to-dec', 'base-to-base', 'direct-passage', 'equations', 'fractional'];
        const cat = selectedCategory === 'all' ? categories[Math.floor(Math.random() * categories.length)] : selectedCategory;
        const diff = selectedDifficulty === 'all' ? 'medium' : selectedDifficulty;
        setDynamicQuestion(generateRandomQuestion(cat, diff));
      } else {
        setDynamicQuestion(null);
        if (currentIndex < filteredQuestions.length - 1) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          setCurrentIndex(0);
        }
      }
    } else {
      // Curated mode
      setDynamicQuestion(null);
      if (currentIndex < filteredQuestions.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        setCurrentIndex(0);
      }
    }
  };

  const checkAnswer = (answerToSubmit = userAnswer) => {
    if (isAnswered || !answerToSubmit.trim()) return;

    const cleanUser = answerToSubmit.trim().toUpperCase().replace('.', ',');
    const cleanCorrect = currentQuestion.correctAnswer.trim().toUpperCase().replace('.', ',');

    const correct = cleanUser === cleanCorrect;
    setIsCorrect(correct);
    setIsAnswered(true);

    if (correct) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 }
      });
    }

    const diffBonus = currentQuestion.difficulty === 'easy' ? 5 : currentQuestion.difficulty === 'medium' ? 15 : 25;

    const result = recordAnswer({
      questionId: currentQuestion.id,
      category: currentQuestion.category,
      isCorrect: correct,
      userAnswer: cleanUser,
      correctAnswer: cleanCorrect,
      timeSpentSeconds: timeSpent,
      difficultyBonus: diffBonus
    });

    setLastXP(result.xpEarned);
    if (result.leveledUp) {
      setLevelUpMessage(`¡Subiste de nivel! Ahora eres: ${result.newLevelTitle}`);
    }
  };

  const categoriesList: { id: ConversionCategory | 'all'; label: string; icon: string }[] = [
    { id: 'all', label: 'Todas', icon: '🌟' },
    { id: 'dec-to-base', label: 'Decimal a Base N', icon: '➗' },
    { id: 'base-to-dec', label: 'Base N a Decimal (TFN)', icon: '🔢' },
    { id: 'base-to-base', label: 'Base N a Base M', icon: '🔄' },
    { id: 'direct-passage', label: 'Pasaje Directo (Bits)', icon: '⚡' },
    { id: 'equations', label: 'Ecuaciones de Base X', icon: '❓' },
    { id: 'fractional', label: 'Números Fraccionarios', icon: '🎯' }
  ];

  const targetKeyboardBase = currentQuestion.targetBase || (currentQuestion.type === 'equation-solve' ? 10 : 16);

  return (
    <div id="practice-section" className="space-y-6 max-w-5xl mx-auto">
      {/* Category Pills Bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-extrabold text-slate-900">
              Entrenador de Preguntas Interactivas
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              id="mode-mixed-btn"
              onClick={() => {
                setMode('mixed');
                resetQuestionState();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                mode === 'mixed'
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Modo Mixto (Oficial + Aleatorias 🎲)
            </button>
            <button
              type="button"
              id="mode-curated-btn"
              onClick={() => {
                setMode('curated');
                resetQuestionState();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                mode === 'curated'
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Guía Oficial UTN ({CURATED_QUESTIONS.length})
            </button>
            <button
              type="button"
              id="mode-infinite-btn"
              onClick={() => {
                setMode('infinite');
                resetQuestionState();
                generateRandomNow();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                mode === 'infinite'
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Generador Infinito ⚡
            </button>
            <button
              type="button"
              id="btn-generate-random-now"
              onClick={generateRandomNow}
              title="Generar una nueva pregunta aleatoria en este momento"
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 shadow-xs flex items-center gap-1.5 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>🎲 Pregunta Aleatoria</span>
            </button>
          </div>
        </div>

        {/* Category horizontal scroll */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categoriesList.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const mastery = cat.id !== 'all' ? progress.categoryStats[cat.id]?.masteryPercentage || 0 : 0;
            return (
              <button
                key={cat.id}
                type="button"
                id={`cat-filter-${cat.id}`}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setCurrentIndex(0);
                  resetQuestionState();
                  if (mode === 'infinite') {
                    setDynamicQuestion(
                      generateRandomQuestion(cat.id === 'all' ? 'dec-to-base' : cat.id, 'medium')
                    );
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-900 shadow-xs ring-1 ring-indigo-400'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
                {cat.id !== 'all' && mastery > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-mono font-bold">
                    {mastery}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Question Card */}
      <div className="relative bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-xs space-y-6">
        {/* Top meta strip */}
        <div className="flex items-center justify-between flex-wrap gap-2 text-xs border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {currentQuestion.title}
            </span>

            {/* Origin Pill: Curated vs Random */}
            {currentQuestion.source ? (
              <span className="px-2 py-0.5 rounded-md font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                <span>📖</span>
                <span>{currentQuestion.source}</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md font-semibold bg-amber-50 text-amber-900 border border-amber-200 flex items-center gap-1">
                <span>🎲</span>
                <span>Pregunta Aleatoria Dinámica</span>
              </span>
            )}

            {/* Difficulty Pill */}
            <span
              className={`px-2 py-0.5 rounded-md font-semibold border capitalize ${
                currentQuestion.difficulty === 'easy'
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : currentQuestion.difficulty === 'medium'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {currentQuestion.difficulty === 'easy' ? 'Nivel Fácil' : currentQuestion.difficulty === 'medium' ? 'Nivel Medio' : 'Nivel Difícil'}
            </span>

            {/* Format Pill */}
            <span className="px-2 py-0.5 rounded-md font-semibold bg-slate-100 text-slate-600 border border-slate-200">
              {currentQuestion.options && currentQuestion.options.length > 0 ? 'Opción Múltiple' : 'Respuesta Libre'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-slate-500 font-medium">
              <Clock className="w-3.5 h-3.5" />
              <span className="font-mono">{timeSpent}s</span>
            </div>

            {progress.currentStreak > 0 && (
              <div className="flex items-center gap-1 text-amber-800 font-bold bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 shadow-xs">
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>Racha: {progress.currentStreak}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsScratchpadOpen(true)}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg flex items-center gap-1 text-xs font-bold border border-slate-200 transition-colors"
            >
              <PenTool className="w-3.5 h-3.5 text-indigo-600" />
              <span>Borrador</span>
            </button>
          </div>
        </div>

        {/* Question Prompt */}
        <div className="space-y-3">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 whitespace-pre-line leading-relaxed">
            {currentQuestion.prompt}
          </h3>

          {/* Special Visual Tag for target base */}
          {currentQuestion.targetBase && (
            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              <span>Objetivo: Escribir el resultado en</span>
              <strong className="text-emerald-700 font-mono text-sm font-bold">
                Base {currentQuestion.targetBase}
                {currentQuestion.targetBase === 2 ? ' (Binario)' : currentQuestion.targetBase === 8 ? ' (Octal)' : currentQuestion.targetBase === 16 ? ' (Hexadecimal)' : ''}
              </strong>
            </div>
          )}
        </div>

        {/* Interaction Type: Multiple Choice or Free Input */}
        {currentQuestion.options && currentQuestion.options.length > 0 ? (
          /* Multiple Choice Options Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = userAnswer === opt;
              let btnStyle = 'bg-slate-50 hover:bg-indigo-50/60 border-slate-200 text-slate-800 hover:border-indigo-300';

              if (isAnswered) {
                if (opt === currentQuestion.correctAnswer) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-400';
                } else if (isSelected && !isCorrect) {
                  btnStyle = 'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-400';
                } else {
                  btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                }
              } else if (isSelected) {
                btnStyle = 'bg-indigo-50 border-indigo-500 text-indigo-900 ring-2 ring-indigo-400';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  id={`mc-opt-${idx}`}
                  disabled={isAnswered}
                  onClick={() => {
                    setUserAnswer(opt);
                    checkAnswer(opt);
                  }}
                  className={`p-4 rounded-xl border font-mono text-base sm:text-lg font-bold flex items-center justify-between transition-all active:scale-98 shadow-xs ${btnStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-slate-200 text-xs font-sans text-slate-700 flex items-center justify-center font-bold">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </div>

                  {isAnswered && opt === currentQuestion.correctAnswer && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  )}
                  {isAnswered && isSelected && !isCorrect && (
                    <XCircle className="w-5 h-5 text-rose-600" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          /* Free Input with Contextual Virtual Keypad */
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                Tu Respuesta (en Base {targetKeyboardBase}):
              </label>

              <div className="flex gap-2">
                <input
                  id="practice-free-input"
                  type="text"
                  value={userAnswer}
                  disabled={isAnswered}
                  onChange={(e) => setUserAnswer(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      checkAnswer();
                    }
                  }}
                  placeholder={`Escribe en base ${targetKeyboardBase}...`}
                  className={`flex-1 bg-slate-50 border rounded-xl px-4 py-3 font-mono text-lg font-bold text-slate-900 tracking-wider focus:outline-hidden focus:ring-2 focus:bg-white ${
                    isAnswered
                      ? isCorrect
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : 'border-rose-400 bg-rose-50 text-rose-900'
                      : 'border-slate-300 focus:ring-indigo-500'
                  }`}
                />

                {!isAnswered ? (
                  <button
                    type="button"
                    id="submit-answer-btn"
                    onClick={() => checkAnswer()}
                    disabled={!userAnswer.trim()}
                    className="px-6 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white font-bold rounded-xl transition-all shadow-xs flex items-center gap-2"
                  >
                    <span>Comprobar</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    id="next-question-btn"
                    onClick={handleNextQuestion}
                    className="px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all shadow-xs flex items-center gap-2"
                  >
                    <span>Siguiente</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Virtual Keypad for ease on touch / mobile */}
            {!isAnswered && (
              <VirtualKeyboard
                base={targetKeyboardBase}
                value={userAnswer}
                onChange={(val) => setUserAnswer(val)}
                onSubmit={() => checkAnswer()}
                allowComma={true}
              />
            )}
          </div>
        )}

        {/* Feedback Alert Strip */}
        {isAnswered && (
          <div
            className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-3">
              {isCorrect ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
              )}
              <div>
                <span className="font-bold text-base block">
                  {isCorrect ? '¡Excelente! Respuesta Correcta 🎉' : 'Respuesta Incorrecta'}
                </span>
                {!isCorrect && (
                  <span className="text-xs text-slate-600">
                    La respuesta correcta es: <strong className="font-mono text-emerald-800 font-bold">{currentQuestion.correctAnswer}</strong>
                  </span>
                )}
                {lastXP !== null && (
                  <span className="text-xs font-bold text-amber-800 block mt-0.5">
                    +{lastXP} XP ganados {isCorrect && progress.currentStreak > 1 ? `(Racha ×${progress.currentStreak})` : ''}
                  </span>
                )}
                {levelUpMessage && (
                  <span className="text-xs font-bold text-indigo-700 block animate-pulse mt-0.5">
                    ✨ {levelUpMessage}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                id="toggle-explanation-btn"
                onClick={() => setShowExplanation(!showExplanation)}
                className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Eye className="w-3.5 h-3.5 text-indigo-600" />
                <span>{showExplanation ? 'Ocultar Resolución' : 'Ver Paso a Paso'}</span>
              </button>

              <button
                type="button"
                id="next-btn-strip"
                onClick={handleNextQuestion}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-all shadow-xs"
              >
                <span>Siguiente Ejercicio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Hint toggle */}
        {!isAnswered && currentQuestion.hint && (
          <div className="pt-2">
            {!showHint ? (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-semibold"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>¿Necesitas una pista?</span>
              </button>
            ) : (
              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-900">
                💡 <strong>Pista didáctica:</strong> {currentQuestion.hint}
              </div>
            )}
          </div>
        )}

        {/* Step-by-Step Resolution Drawer / Accordion */}
        {showExplanation && (
          <div className="pt-4 border-t border-slate-200 space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                Resolución Detallada de la Guía de Autoestudio:
              </span>
            </div>
            <StepByStepVisualizer explanation={currentQuestion.explanation} />
          </div>
        )}
      </div>

      {/* Scratchpad Modal */}
      <Scratchpad
        isOpen={isScratchpadOpen}
        onClose={() => setIsScratchpadOpen(false)}
      />
    </div>
  );
};
