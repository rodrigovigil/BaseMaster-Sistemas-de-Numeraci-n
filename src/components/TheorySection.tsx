import React, { useState } from 'react';
import { BookOpen, ChevronRight, Sparkles, Check, Calculator, ArrowRight } from 'lucide-react';
import { THEORY_SECTIONS, TheorySectionData } from '../data/theoryData';
import { generateFullExplanation } from '../utils/baseConverter';
import { StepByStepVisualizer } from './StepByStepVisualizer';

interface TheorySectionProps {
  onGoToPractice: () => void;
  onGoToCalculator: () => void;
}

export const TheorySection: React.FC<TheorySectionProps> = ({ onGoToPractice, onGoToCalculator }) => {
  const [activeSectionId, setActiveSectionId] = useState<string>(THEORY_SECTIONS[0].id);

  const currentSection = THEORY_SECTIONS.find((s) => s.id === activeSectionId) || THEORY_SECTIONS[0];

  return (
    <div id="theory-section" className="space-y-6 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-indigo-50 via-slate-50 to-white border border-indigo-200 rounded-2xl shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Guías de Autoestudio: Sistemas de Numeración & Cambios de Base
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            Basado en la Guía de Cátedra de Arquitectura de Computadoras (UTN F.R.Re.).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onGoToPractice}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-xs active:scale-95"
          >
            <span>Ir a Practicar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid Layout: Sidebar Navigation + Article Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-4 space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider px-2 block mb-1">
            Índice de Contenidos
          </span>
          <div className="space-y-1.5">
            {THEORY_SECTIONS.map((sec) => {
              const isActive = sec.id === activeSectionId;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSectionId(sec.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                    isActive
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-950 shadow-xs ring-1 ring-indigo-400'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.2 rounded-full bg-slate-100 text-indigo-700 border border-slate-200">
                        {sec.category}
                      </span>
                      <span className="text-[10px] text-slate-500">{sec.readTime}</span>
                    </div>
                    <h4 className="font-bold text-sm leading-snug">{sec.title}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1">{sec.summary}</p>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 mt-1 transition-transform ${isActive ? 'rotate-90 text-indigo-600' : 'text-slate-400'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Article Content */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-indigo-700 font-semibold mb-2">
              <span>{currentSection.category}</span>
              <span>•</span>
              <span>{currentSection.readTime} de lectura</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              {currentSection.title}
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {currentSection.summary}
            </p>
          </div>

          <div className="space-y-6">
            {currentSection.content.map((item, idx) => (
              <div key={idx} className="space-y-3 pt-4 border-t border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-600" />
                  {item.heading}
                </h3>

                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {item.text}
                </p>

                {item.formula && (
                  <div className="p-4 bg-slate-50 border border-indigo-200 rounded-xl font-mono text-center text-sm sm:text-base text-indigo-900 font-bold overflow-x-auto shadow-inner">
                    {item.formula}
                  </div>
                )}

                {item.keyPoints && (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Puntos Clave:
                    </span>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                      {item.keyPoints.map((pt, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {item.example && (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-800 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" /> {item.example.title}
                      </span>
                      <span className="text-xs text-slate-600 font-mono font-semibold">
                        {item.example.problem}
                      </span>
                    </div>

                    <div className="space-y-1.5 font-mono text-xs text-slate-800 bg-white p-3 rounded-lg border border-slate-200 shadow-xs">
                      {item.example.steps.map((st, sIdx) => (
                        <div key={sIdx} className="text-slate-700">
                          {st}
                        </div>
                      ))}
                    </div>

                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-mono font-bold text-emerald-900 flex items-center justify-between">
                      <span>Resultado final:</span>
                      <span className="text-sm text-emerald-800">{item.example.result}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Action footer */}
          <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onGoToCalculator}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border border-slate-200"
            >
              <Calculator className="w-4 h-4 text-indigo-600" />
              <span>Probar en la Calculadora</span>
            </button>

            <button
              type="button"
              onClick={onGoToPractice}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
            >
              <span>Practicar este Tema</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
