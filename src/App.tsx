import React, { useState } from 'react';
import { ProgressProvider } from './context/ProgressContext';
import { Navbar, ActiveTab } from './components/Navbar';
import { TheorySection } from './components/TheorySection';
import { PracticeSection } from './components/PracticeSection';
import { StepByStepCalculator } from './components/StepByStepCalculator';
import { BaseTableSection } from './components/BaseTableSection';
import { ProgressDashboard } from './components/ProgressDashboard';

export function MainContent() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('practice');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'practice' && <PracticeSection />}
        {activeTab === 'theory' && (
          <TheorySection
            onGoToPractice={() => setActiveTab('practice')}
            onGoToCalculator={() => setActiveTab('calculator')}
          />
        )}
        {activeTab === 'calculator' && <StepByStepCalculator />}
        {activeTab === 'table' && <BaseTableSection />}
        {activeTab === 'progress' && <ProgressDashboard />}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white/90 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-semibold text-slate-700">
              BaseMaster — Guías de Autoestudio & Práctica Interactiva
            </span>
          </div>
          <div>
            <span className="text-slate-500">Diseñado con AI Studio por Ing. Rodrigo Vigil para la Cátedra de Arquitectura de Computadoras (UTN FRRe).</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <MainContent />
    </ProgressProvider>
  );
}
