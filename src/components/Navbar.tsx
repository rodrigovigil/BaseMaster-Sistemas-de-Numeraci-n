import React from 'react';
import {
  BookOpen,
  Brain,
  Calculator,
  Table,
  BarChart3,
  Flame,
  Zap,
  Award
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';

export type ActiveTab = 'theory' | 'practice' | 'calculator' | 'table' | 'progress';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { progress } = useProgress();

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'practice', label: 'Practicar & Quiz', icon: <Brain className="w-4 h-4" /> },
    { id: 'theory', label: 'Guía & Teoría', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'calculator', label: 'Calculadora Paso a Paso', icon: <Calculator className="w-4 h-4" /> },
    { id: 'table', label: 'Tabla de Bases', icon: <Table className="w-4 h-4" /> },
    { id: 'progress', label: 'Mi Progreso', icon: <BarChart3 className="w-4 h-4" /> }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* App Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-500 p-0.5 shadow-xs flex items-center justify-center">
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
                <span className="font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-emerald-600 text-base">
                  01
                </span>
              </div>
            </div>

            <div>
              <h1 className="font-black text-slate-900 text-base sm:text-lg tracking-tight flex items-center gap-1.5">
                <span>BaseMaster</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 hidden sm:inline">
                  UTN Ed.
                </span>
              </h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Sistemas de Numeración & Cambios de Base
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* User Gamification Stats Header Pill */}
          <div className="flex items-center gap-2">
            {/* Streak Flame */}
            {progress.currentStreak > 0 && (
              <div
                className="flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-1 rounded-xl text-xs font-bold shadow-xs"
                title={`Racha actual: ${progress.currentStreak} ejercicios seguidos`}
              >
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span className="font-mono">{progress.currentStreak}</span>
              </div>
            )}

            {/* Level & XP button badge */}
            <button
              type="button"
              id="nav-profile-pill"
              onClick={() => setActiveTab('progress')}
              className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 px-2.5 sm:px-3 py-1 rounded-xl transition-all shadow-xs"
            >
              <div className="flex items-center gap-1 text-xs font-bold text-indigo-700">
                <Zap className="w-3.5 h-3.5 text-indigo-600 fill-indigo-100" />
                <span className="font-mono">{progress.xp} XP</span>
              </div>

              <span className="w-1 h-1 rounded-full bg-slate-300 hidden sm:inline" />

              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 hidden sm:inline">
                Nv. {progress.level}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Tabs (bottom or sub-bar) */}
        <div className="flex md:hidden items-center justify-between overflow-x-auto py-2 border-t border-slate-200 gap-1 text-xs">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                id={`nav-mobile-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap font-bold flex items-center gap-1 transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
