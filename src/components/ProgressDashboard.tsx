import React, { useState } from 'react';
import {
  Award,
  Flame,
  Zap,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Download,
  Upload,
  BarChart3,
  Trophy,
  History,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { ACHIEVEMENTS_LIST, useProgress } from '../context/ProgressContext';
import { ConversionCategory } from '../types';

export const ProgressDashboard: React.FC = () => {
  const { progress, resetProgress, exportProgressJSON, importProgressJSON } = useProgress();
  const [historyFilter, setHistoryFilter] = useState<'all' | 'correct' | 'incorrect'>('all');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const categoryLabels: Record<ConversionCategory, { name: string; icon: string }> = {
    'dec-to-base': { name: 'Decimal a Base N', icon: '➗' },
    'base-to-dec': { name: 'Base N a Decimal (TFN)', icon: '🔢' },
    'base-to-base': { name: 'Base N a Base M', icon: '🔄' },
    'direct-passage': { name: 'Pasaje Directo (Bits)', icon: '⚡' },
    'equations': { name: 'Ecuaciones de Base X', icon: '❓' },
    'fractional': { name: 'Números Fraccionarios', icon: '🎯' }
  };

  const accuracyRate = progress.totalAnswered > 0
    ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
    : 0;

  // Level progress percentage calculation
  const currentLevel = progress.level;
  const nextLevelXP = currentLevel * 350;
  const currentLevelBaseXP = (currentLevel - 1) * 350;
  const progressInLevel = Math.max(0, progress.xp - currentLevelBaseXP);
  const spanXP = Math.max(1, nextLevelXP - currentLevelBaseXP);
  const levelPercent = Math.min(100, Math.round((progressInLevel / spanXP) * 100));

  const filteredHistory = progress.history.filter((h) => {
    if (historyFilter === 'correct') return h.wasCorrect;
    if (historyFilter === 'incorrect') return !h.wasCorrect;
    return true;
  });

  const handleExport = () => {
    const data = exportProgressJSON();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `basemaster-progreso-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importProgressJSON(content);
        if (success) {
          alert('¡Progreso importado con éxito!');
        } else {
          alert('Archivo de progreso no válido.');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div id="progress-dashboard-section" className="space-y-6 max-w-6xl mx-auto">
      {/* Header Profile Banner */}
      <div className="p-6 sm:p-8 bg-gradient-to-br from-indigo-50 via-slate-50 to-white border border-indigo-100 rounded-3xl shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-400 p-0.5 shadow-sm flex items-center justify-center">
              <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
                <Trophy className="w-8 h-8 text-amber-500" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                  Nivel {progress.level}
                </span>
                <span className="text-xs text-slate-500 font-mono font-semibold">
                  {progress.xp} XP Totales
                </span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 mt-1">
                {progress.levelTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs active:scale-95"
              title="Descargar copia de tu progreso"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Exportar</span>
            </button>

            <label className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95">
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Importar</span>
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>
        </div>

        {/* Level XP Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-600 font-medium">
            <span>Progreso hacia Nivel {progress.level + 1}</span>
            <span className="font-mono text-indigo-700 font-bold">{levelPercent}%</span>
          </div>
          <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden border border-slate-200">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500 rounded-full"
              style={{ width: `${levelPercent}%` }}
            />
          </div>
        </div>

        {/* 4 Stat Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mb-1">
              <Zap className="w-4 h-4 text-indigo-600" />
              <span>Experiencia</span>
            </div>
            <div className="text-2xl font-black text-slate-900 font-mono">
              {progress.xp} <span className="text-xs text-indigo-600 font-normal">XP</span>
            </div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mb-1">
              <Flame className="w-4 h-4 text-amber-500" />
              <span>Racha Actual</span>
            </div>
            <div className="text-2xl font-black text-amber-700 font-mono flex items-baseline gap-1">
              {progress.currentStreak}
              <span className="text-xs text-slate-500 font-normal">
                (Mejor: {progress.bestStreak})
              </span>
            </div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Aciertos / Total</span>
            </div>
            <div className="text-2xl font-black text-emerald-700 font-mono">
              {progress.totalCorrect}
              <span className="text-sm text-slate-400 font-normal">/{progress.totalAnswered}</span>
            </div>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mb-1">
              <BarChart3 className="w-4 h-4 text-sky-600" />
              <span>Tasa de Éxito</span>
            </div>
            <div className="text-2xl font-black text-sky-700 font-mono">
              {accuracyRate}%
            </div>
          </div>
        </div>
      </div>

      {/* Category Mastery Progress Breakdown */}
      <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            Dominio de Competencias por Categoría
          </h3>
          <span className="text-xs text-slate-500">Basado en aciertos acumulados</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(Object.keys(categoryLabels) as ConversionCategory[]).map((catKey) => {
            const info = categoryLabels[catKey];
            const stats = progress.categoryStats[catKey] || { answered: 0, correct: 0, masteryPercentage: 0 };
            const pct = stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;

            return (
              <div
                key={catKey}
                className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-slate-800 flex items-center gap-2">
                    <span>{info.icon}</span>
                    <span>{info.name}</span>
                  </span>
                  <span className="font-mono text-xs font-bold text-emerald-700">
                    {stats.correct}/{stats.answered} ({pct}%)
                  </span>
                </div>

                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievements / Badges Section */}
      <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            Logros & Medallas Desbloqueables
          </h3>
          <span className="text-xs text-amber-800 font-mono font-bold">
            {progress.unlockedAchievements.length} / {ACHIEVEMENTS_LIST.length} Desbloqueados
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ACHIEVEMENTS_LIST.map((ach) => {
            const isUnlocked = progress.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-xl border transition-all flex items-start gap-3 ${
                  isUnlocked
                    ? 'bg-amber-50/70 border-amber-300 text-slate-800 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isUnlocked
                      ? 'bg-amber-100 text-amber-700 border border-amber-300'
                      : 'bg-slate-200 text-slate-500 border border-slate-300'
                  }`}
                >
                  <Sparkles className="w-5 h-5" />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-bold text-sm text-slate-900">{ach.title}</h4>
                    {isUnlocked && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">{ach.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* History Log */}
      <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600" />
            Historial Reciente de Intentos ({progress.history.length})
          </h3>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setHistoryFilter('all')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                historyFilter === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setHistoryFilter('correct')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                historyFilter === 'correct'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Aciertos
            </button>
            <button
              type="button"
              onClick={() => setHistoryFilter('incorrect')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                historyFilter === 'incorrect'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Errores
            </button>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm bg-slate-50 rounded-xl border border-slate-200">
            No hay registros para este filtro aún. ¡Resuelve algunos ejercicios en el Entrenador!
          </div>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {filteredHistory.map((item) => (
              <div
                key={item.id}
                className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5">
                  {item.wasCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span className="text-slate-800 font-bold font-sans">
                    {categoryLabels[item.category]?.name || item.category}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-slate-600">
                  <span>
                    Tu rta: <strong className={item.wasCorrect ? 'text-emerald-700' : 'text-rose-700'}>{item.userAnswer}</strong>
                  </span>
                  {!item.wasCorrect && (
                    <span>
                      Correcta: <strong className="text-emerald-700">{item.correctAnswer}</strong>
                    </span>
                  )}
                  <span className="text-slate-400">
                    {item.timeSpentSeconds}s
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Danger Zone: Reset Progress */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between flex-wrap gap-3">
        <div className="text-xs text-slate-600">
          ¿Deseas reiniciar tus estadísticas y comenzar desde cero?
        </div>

        {!showResetConfirm ? (
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reiniciar Progreso</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-rose-700 font-bold">¿Estás seguro?</span>
            <button
              type="button"
              onClick={() => {
                resetProgress();
                setShowResetConfirm(false);
              }}
              className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-xs font-bold shadow-xs"
            >
              Sí, reiniciar
            </button>
            <button
              type="button"
              onClick={() => setShowResetConfirm(false)}
              className="px-3 py-1 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded text-xs font-medium"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
