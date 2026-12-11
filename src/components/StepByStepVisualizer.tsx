import React from 'react';
import { ArrowUp, CornerRightDown, CheckCircle2, Info } from 'lucide-react';
import { ConversionExplanation } from '../types';

interface StepByStepVisualizerProps {
  explanation: ConversionExplanation | string;
}

export const StepByStepVisualizer: React.FC<StepByStepVisualizerProps> = ({ explanation }) => {
  if (typeof explanation === 'string') {
    return (
      <div className="p-4 bg-slate-100 border border-slate-200 rounded-xl whitespace-pre-line font-mono text-sm text-slate-800">
        {explanation}
      </div>
    );
  }

  const {
    fromNumber,
    fromBase,
    toNumber,
    toBase,
    method,
    polynomialSteps,
    divisionSteps,
    multiplicationSteps,
    directSteps,
    intermediateDecimal,
    notes
  } = explanation;

  return (
    <div className="space-y-6 text-slate-800">
      {/* Result summary banner */}
      <div className="p-4 bg-indigo-50/80 border border-indigo-200 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <span className="text-xs text-indigo-700 font-semibold uppercase tracking-wider block mb-1">
            Resultado de la Conversión
          </span>
          <div className="flex items-baseline gap-2 font-mono">
            <span className="text-xl sm:text-2xl font-bold text-slate-900">
              {fromNumber}
              <sub className="text-sm text-indigo-600 font-semibold">({fromBase})</sub>
            </span>
            <span className="text-indigo-500 font-bold text-xl">=</span>
            <span className="text-xl sm:text-2xl font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded border border-emerald-300">
              {toNumber}
              <sub className="text-sm text-emerald-800 font-semibold">({toBase})</sub>
            </span>
          </div>
        </div>

        <div className="text-right text-xs text-slate-500">
          <span className="bg-white px-2.5 py-1 rounded-full border border-slate-200 text-indigo-700 font-semibold shadow-xs">
            Método: {method === 'polynomial' ? 'Teorema Fundamental (TFN)' : method === 'divisions' ? 'Divisiones Sucesivas' : method === 'direct' ? 'Pasaje Directo (Bits)' : 'Combinado (Vía Decimal)'}
          </span>
        </div>
      </div>

      {/* Case 1: Polynomial Breakdown (TFN) */}
      {polynomialSteps && (
        <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <Info className="w-4 h-4 text-indigo-600" />
            <h4 className="font-semibold text-slate-900 text-sm">
              Descomposición Polinómica (Teorema Fundamental de la Numeración)
            </h4>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="flex flex-wrap gap-2 items-center font-mono text-sm">
              <span className="font-bold text-slate-600">N = </span>
              {polynomialSteps.integerTerms.map((term, idx) => (
                <React.Fragment key={`int-${idx}`}>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-center min-w-[70px] shadow-xs">
                    <div className="text-indigo-700 font-bold text-base">
                      {term.digit} <span className="text-xs text-slate-500 font-normal">· {term.base}<sup>{term.power}</sup></span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 font-medium">
                      = {term.termValue}
                    </div>
                  </div>
                  {idx < polynomialSteps.integerTerms.length - 1 && (
                    <span className="text-slate-400 font-bold">+</span>
                  )}
                </React.Fragment>
              ))}

              {polynomialSteps.fractionalTerms && polynomialSteps.fractionalTerms.length > 0 && (
                <>
                  <span className="text-amber-700 font-bold px-1">+ [coma] +</span>
                  {polynomialSteps.fractionalTerms.map((term, idx) => (
                    <React.Fragment key={`frac-${idx}`}>
                      <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200 text-center min-w-[70px] shadow-xs">
                        <div className="text-amber-800 font-bold text-base">
                          {term.digit} <span className="text-xs text-slate-500 font-normal">· {term.base}<sup>{term.power}</sup></span>
                        </div>
                        <div className="text-xs text-amber-700 mt-0.5 font-medium">
                          = {term.termValue}
                        </div>
                      </div>
                      {idx < polynomialSteps.fractionalTerms!.length - 1 && (
                        <span className="text-slate-400 font-bold">+</span>
                      )}
                    </React.Fragment>
                  ))}
                </>
              )}
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 font-mono text-sm flex items-center justify-between">
            <span className="text-slate-600 font-medium">Suma total de términos:</span>
            <span className="text-emerald-700 font-bold text-base">
              {polynomialSteps.sumCalculation}
            </span>
          </div>
        </div>
      )}

      {/* Case 2: Division Ladder for Decimal to Base */}
      {divisionSteps && divisionSteps.length > 0 && (
        <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div className="flex items-center gap-2">
              <CornerRightDown className="w-4 h-4 text-emerald-600" />
              <h4 className="font-semibold text-slate-900 text-sm">
                Método de Divisiones Sucesivas (Parte Entera)
              </h4>
            </div>
            <span className="text-xs text-emerald-700 flex items-center gap-1 font-semibold">
              <ArrowUp className="w-3.5 h-3.5" /> Leer restos en orden inverso
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Division table representation */}
            <div className="space-y-2">
              {divisionSteps.map((step, idx) => {
                const isLast = idx === divisionSteps.length - 1;
                return (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-lg border font-mono text-sm flex items-center justify-between transition-all ${
                      isLast
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-semibold w-6">#{idx + 1}</span>
                      <span>
                        <strong className="text-slate-900">{step.dividend}</strong> ÷ {step.divisor} = <strong>{step.quotient}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Resto:</span>
                      <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded font-bold">
                        {step.remainder}
                        {step.remainder >= 10 ? ` (${step.remainderSymbol})` : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reverse Reading Arrow Diagram */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-center items-center text-center">
              <span className="text-xs text-slate-500 mb-2 font-medium">Composición del número final:</span>
              <div className="flex items-center gap-1 font-mono text-xl font-bold text-emerald-800 bg-white px-4 py-2 rounded-lg border border-emerald-300 shadow-xs">
                {divisionSteps
                  .slice()
                  .reverse()
                  .map((s, i) => (
                    <span
                      key={i}
                      className="px-1.5 py-0.5 bg-emerald-100 rounded border border-emerald-300 text-emerald-900"
                      title={`Resto paso ${divisionSteps.length - i}`}
                    >
                      {s.remainderSymbol}
                    </span>
                  ))}
                <sub className="text-xs text-emerald-700 ml-1 font-bold">({toBase})</sub>
              </div>

              <div className="mt-3 flex items-center gap-1 text-xs text-indigo-700 font-semibold">
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Orden: Último cociente/resto → Primer resto</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Case 2.1: Successive Multiplications (Fractional) */}
      {multiplicationSteps && multiplicationSteps.length > 0 && (
        <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3 shadow-xs">
          <h4 className="font-semibold text-slate-900 text-sm border-b border-slate-200 pb-2">
            Multiplicaciones Sucesivas (Parte Decimal / Fraccionaria)
          </h4>
          <div className="space-y-2">
            {multiplicationSteps.map((m, idx) => (
              <div
                key={idx}
                className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 font-mono text-sm flex items-center justify-between"
              >
                <span>
                  {m.fraction.toFixed(4)} × {m.multiplier} = <strong>{m.result.toFixed(4)}</strong>
                </span>
                <span className="text-xs text-amber-800 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-300">
                  Dígito parte entera: {m.integerSymbol}
                </span>
              </div>
            ))}
          </div>
          <span className="text-xs text-slate-500 block">
            * Los dígitos de la parte decimal se toman de arriba hacia abajo (orden directo).
          </span>
        </div>
      )}

      {/* Case 3: Direct Passage Grouping Diagram */}
      {directSteps && (
        <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <CheckCircle2 className="w-4 h-4 text-sky-600" />
            <h4 className="font-semibold text-slate-900 text-sm">
              Pasaje Directo por Agrupación / Expansión de Bits ({directSteps.groupSize} bits por dígito)
            </h4>
          </div>

          <div>
            <span className="text-xs text-slate-600 block mb-2 font-medium">Parte Entera:</span>
            <div className="flex flex-wrap gap-2 items-center">
              {directSteps.groups.map((grp, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-sky-50/60 rounded-xl border border-sky-200 text-center font-mono shadow-xs flex flex-col items-center min-w-[75px]"
                >
                  <span className="text-xs text-slate-500">Grupo {idx + 1}</span>
                  <span className="text-sky-800 font-bold text-lg my-0.5">{grp.groupDigits}</span>
                  <span className="text-xs text-slate-400">↓</span>
                  <span className="text-emerald-800 font-extrabold text-lg px-2 py-0.5 bg-emerald-100 rounded border border-emerald-300 mt-0.5">
                    {grp.equivalentDigit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {directSteps.fractionalGroups && (
            <div className="pt-2 border-t border-slate-200">
              <span className="text-xs text-amber-800 block mb-2 font-medium">Parte Fraccionaria (después de la coma):</span>
              <div className="flex flex-wrap gap-2 items-center">
                {directSteps.fractionalGroups.map((grp, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-center font-mono shadow-xs flex flex-col items-center min-w-[75px]"
                  >
                    <span className="text-xs text-slate-500">Frac {idx + 1}</span>
                    <span className="text-amber-800 font-bold text-lg my-0.5">{grp.groupDigits}</span>
                    <span className="text-xs text-slate-400">↓</span>
                    <span className="text-emerald-800 font-extrabold text-lg px-2 py-0.5 bg-emerald-100 rounded border border-emerald-300 mt-0.5">
                      {grp.equivalentDigit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Case 4: Combined Bridge through Decimal */}
      {intermediateDecimal && (
        <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3 shadow-xs">
          <h4 className="font-semibold text-slate-900 text-sm border-b border-slate-200 pb-2 flex items-center gap-2">
            <Info className="w-4 h-4 text-indigo-600" />
            Método Puente: Base {fromBase} → Decimal (10) → Base {toBase}
          </h4>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 font-mono text-sm space-y-1.5">
            <div className="text-slate-700">
              <strong>Paso 1:</strong> {fromNumber}₍{fromBase}₎ a Decimal = <strong className="text-indigo-700 font-bold">{intermediateDecimal.value}₁₀</strong>
            </div>
            <div className="text-slate-700">
              <strong>Paso 2:</strong> {intermediateDecimal.value}₁₀ a Base {toBase} = <strong className="text-emerald-700 font-bold">{toNumber}₍{toBase}₎</strong>
            </div>
          </div>
        </div>
      )}

      {/* Notes and Tips */}
      {notes.length > 0 && (
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
          <span className="text-xs font-semibold text-slate-700 block uppercase tracking-wider">
            Notas pedagógicas:
          </span>
          <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
            {notes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
