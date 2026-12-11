import React, { useState, useMemo } from 'react';
import { Calculator, ArrowRightLeft, Sparkles, RefreshCw, PenTool } from 'lucide-react';
import { validateNumberInBase, generateFullExplanation } from '../utils/baseConverter';
import { StepByStepVisualizer } from './StepByStepVisualizer';
import { VirtualKeyboard } from './VirtualKeyboard';
import { Scratchpad } from './Scratchpad';

export const StepByStepCalculator: React.FC = () => {
  const [fromBase, setFromBase] = useState<number>(10);
  const [toBase, setToBase] = useState<number>(2);
  const [inputVal, setInputVal] = useState<string>('207');
  const [showKeyboard, setShowKeyboard] = useState<boolean>(true);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState<boolean>(false);

  const validation = useMemo(() => {
    return validateNumberInBase(inputVal, fromBase);
  }, [inputVal, fromBase]);

  const explanation = useMemo(() => {
    if (!validation.isValid || !inputVal.trim()) return null;
    try {
      return generateFullExplanation(inputVal, fromBase, toBase);
    } catch {
      return null;
    }
  }, [inputVal, fromBase, toBase, validation.isValid]);

  const swapBases = () => {
    const tempB = fromBase;
    setFromBase(toBase);
    setToBase(tempB);
    if (explanation) {
      setInputVal(explanation.toNumber);
    }
  };

  const presetExamples = [
    { name: 'Decimal a Binario', val: '207', from: 10, to: 2 },
    { name: 'Fraccionario 207,625', val: '207,625', from: 10, to: 2 },
    { name: 'Hexa 5B2,E a Dec', val: '5B2,E', from: 16, to: 10 },
    { name: 'Base 5 a Base 9', val: '42301', from: 5, to: 9 },
    { name: 'Binario a Hexa', val: '10001101010001101111', from: 2, to: 16 },
    { name: 'Octal a Binario', val: '5274', from: 8, to: 2 },
    { name: 'Base 6 a Dec 1523', val: '1523', from: 6, to: 10 },
  ];

  return (
    <div id="step-calculator-section" className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Calculator className="w-6 h-6 text-indigo-600" />
            Calculadora & Visualizador Didáctico Paso a Paso
          </h2>
          <p className="text-sm text-slate-500">
            Convierte cualquier número entre bases 2 a 36 y observa el desarrollo detallado (TFN, divisiones o pasaje directo).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsScratchpadOpen(true)}
          className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-indigo-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs active:scale-95"
        >
          <PenTool className="w-4 h-4 text-indigo-600" />
          <span>Abrir Pizarra de Borrador</span>
        </button>
      </div>

      {/* Preset Quick Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-600 font-semibold whitespace-nowrap flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Ejemplos de la Guía UTN:
        </span>
        {presetExamples.map((ex, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setFromBase(ex.from);
              setToBase(ex.to);
              setInputVal(ex.val);
            }}
            className="px-2.5 py-1 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-lg text-slate-700 hover:text-indigo-700 transition-all whitespace-nowrap active:scale-95 shadow-xs font-medium"
          >
            {ex.name}
          </button>
        ))}
      </div>

      {/* Control Panel */}
      <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Base Origin */}
          <div className="md:col-span-3 space-y-1.5">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              Base de Origen
            </label>
            <select
              id="calc-from-base"
              value={fromBase}
              onChange={(e) => setFromBase(parseInt(e.target.value))}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 font-semibold text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            >
              {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 20, 36].map((b) => (
                <option key={b} value={b}>
                  Base {b} {b === 2 ? '(Binario)' : b === 8 ? '(Octal)' : b === 10 ? '(Decimal)' : b === 16 ? '(Hexadecimal)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <div className="md:col-span-1 flex justify-center pb-1">
            <button
              type="button"
              id="calc-swap-bases"
              onClick={swapBases}
              className="p-2.5 bg-slate-100 hover:bg-indigo-600 hover:text-white text-slate-700 rounded-xl border border-slate-200 transition-all shadow-xs active:scale-95"
              title="Intercambiar bases"
            >
              <ArrowRightLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Base Target */}
          <div className="md:col-span-3 space-y-1.5">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              Base de Destino
            </label>
            <select
              id="calc-to-base"
              value={toBase}
              onChange={(e) => setToBase(parseInt(e.target.value))}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 font-semibold text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            >
              {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 20, 36].map((b) => (
                <option key={b} value={b}>
                  Base {b} {b === 2 ? '(Binario)' : b === 8 ? '(Octal)' : b === 10 ? '(Decimal)' : b === 16 ? '(Hexadecimal)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Input Number */}
          <div className="md:col-span-5 space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Número a Convertir (en Base {fromBase})
              </label>
              <button
                type="button"
                onClick={() => setShowKeyboard(!showKeyboard)}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold underline"
              >
                {showKeyboard ? 'Ocultar Teclado' : 'Mostrar Teclado'}
              </button>
            </div>

            <div className="relative">
              <input
                id="calc-input-number"
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value.toUpperCase())}
                placeholder={`Ej: ${fromBase === 2 ? '1101' : fromBase === 16 ? '5B2,E' : '207'}`}
                className={`w-full bg-slate-50 border rounded-xl px-4 py-2.5 font-mono text-lg font-bold text-slate-900 tracking-wider focus:outline-hidden focus:ring-2 focus:bg-white ${
                  validation.isValid
                    ? 'border-slate-300 focus:ring-indigo-500'
                    : 'border-rose-400 focus:ring-rose-500 bg-rose-50/30'
                }`}
              />
              {inputVal && (
                <button
                  type="button"
                  onClick={() => setInputVal('')}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  title="Limpiar"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Validation error message */}
        {!validation.isValid && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-medium">
            ⚠️ {validation.error}
          </div>
        )}

        {/* Dynamic Context Keypad */}
        {showKeyboard && (
          <VirtualKeyboard
            base={fromBase}
            value={inputVal}
            onChange={(newV) => setInputVal(newV)}
            allowComma={true}
          />
        )}
      </div>

      {/* Visual Step-by-Step Breakdown Display */}
      {explanation && (
        <div className="transition-all animate-fadeIn">
          <StepByStepVisualizer explanation={explanation} />
        </div>
      )}

      {/* Scratchpad modal */}
      <Scratchpad
        isOpen={isScratchpadOpen}
        onClose={() => setIsScratchpadOpen(false)}
      />
    </div>
  );
};
