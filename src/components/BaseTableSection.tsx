import React, { useState, useMemo } from 'react';
import { Table, Search, Sparkles, ArrowRight, Check } from 'lucide-react';
import { decimalToBase } from '../utils/baseConverter';

export const BaseTableSection: React.FC<{ onSelectNumber?: (val: string, base: number) => void }> = ({ onSelectNumber }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [highlightRow, setHighlightRow] = useState<number | null>(null);
  const [maxRows, setMaxRows] = useState<number>(32);

  // Bases to display in the table
  const displayedBases = [
    { base: 2, name: 'Binario', code: 'BIN' },
    { base: 3, name: 'Base 3', code: 'B3' },
    { base: 4, name: 'Base 4', code: 'B4' },
    { base: 5, name: 'Base 5', code: 'B5' },
    { base: 6, name: 'Base 6', code: 'B6' },
    { base: 7, name: 'Base 7', code: 'B7' },
    { base: 8, name: 'Octal', code: 'OCT' },
    { base: 9, name: 'Base 9', code: 'B9' },
    { base: 10, name: 'Decimal', code: 'DEC' },
    { base: 11, name: 'Base 11', code: 'B11' },
    { base: 12, name: 'Base 12', code: 'B12' },
    { base: 13, name: 'Base 13', code: 'B13' },
    { base: 14, name: 'Base 14', code: 'B14' },
    { base: 15, name: 'Base 15', code: 'B15' },
    { base: 16, name: 'Hexadecimal', code: 'HEX' },
  ];

  interface TableRow {
    decimal: number;
    values: Record<number, string>;
  }

  // Generate rows for 0..maxRows
  const tableData: TableRow[] = useMemo(() => {
    const rows: TableRow[] = [];
    for (let dec = 0; dec <= maxRows; dec++) {
      const valuesByBase: Record<number, string> = {};
      displayedBases.forEach((b) => {
        valuesByBase[b.base] = decimalToBase(dec, b.base);
      });
      rows.push({ decimal: dec, values: valuesByBase });
    }
    return rows;
  }, [maxRows]);

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return tableData;
    const term = searchTerm.trim().toUpperCase();
    return tableData.filter((row) => {
      if (row.decimal.toString() === term) return true;
      return Object.values(row.values).some((val: string) => val.includes(term));
    });
  }, [tableData, searchTerm]);

  return (
    <div id="base-table-section" className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Table className="w-6 h-6 text-indigo-600" />
            Tabla Comparativa de Sistemas de Numeración (Bases 2 a 16)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Equivalencias simultáneas para observar la evolución posicional y la agrupación de bits (Guía UTN Pág 13).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              id="table-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar número o símbolo..."
              className="bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 w-48 sm:w-64 shadow-xs"
            />
          </div>

          <select
            value={maxRows}
            onChange={(e) => setMaxRows(parseInt(e.target.value))}
            className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 shadow-xs"
          >
            <option value={16}>Primeros 16 valores</option>
            <option value={32}>Primeros 32 valores</option>
            <option value={64}>Primeros 64 valores</option>
            <option value={128}>Primeros 128 valores</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-600">
                {displayedBases.map((b) => (
                  <th
                    key={b.base}
                    className={`p-3 font-bold whitespace-nowrap text-center ${
                      b.base === 10
                        ? 'bg-amber-100/70 text-amber-900 border-x border-amber-200'
                        : b.base === 2
                        ? 'bg-indigo-100/70 text-indigo-900'
                        : b.base === 8
                        ? 'bg-sky-100/70 text-sky-900'
                        : b.base === 16
                        ? 'bg-emerald-100/70 text-emerald-900'
                        : ''
                    }`}
                  >
                    <div>{b.name}</div>
                    <div className="text-[10px] font-semibold opacity-80">Base {b.base}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {filteredData.map((row) => {
                const isHovered = highlightRow === row.decimal;
                return (
                  <tr
                    key={row.decimal}
                    onMouseEnter={() => setHighlightRow(row.decimal)}
                    onMouseLeave={() => setHighlightRow(null)}
                    className={`transition-colors text-center ${
                      isHovered
                        ? 'bg-indigo-50/80'
                        : row.decimal % 2 === 0
                        ? 'bg-slate-50/50'
                        : 'bg-white'
                    }`}
                  >
                    {displayedBases.map((b) => {
                      const val = row.values[b.base];
                      const isDec = b.base === 10;
                      return (
                        <td
                          key={b.base}
                          className={`p-2.5 whitespace-nowrap ${
                            isDec
                              ? 'font-bold text-amber-900 bg-amber-50/60 border-x border-amber-200'
                              : b.base === 2
                              ? 'text-indigo-700 font-semibold'
                              : b.base === 16
                              ? 'text-emerald-700 font-bold'
                              : 'text-slate-700'
                          }`}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Observation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-1.5 shadow-xs">
          <span className="font-bold text-indigo-700 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Aumento de Dígitos
          </span>
          <p className="text-slate-600 leading-relaxed">
            A menor base, mayor es la cantidad de dígitos para la misma cantidad. El valor 15₁₀ requiere solo 1 dígito en Hexa (F), pero 4 dígitos en Binario (1111).
          </p>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-1.5 shadow-xs">
          <span className="font-bold text-sky-700 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-sky-600" /> Potencias de 2
          </span>
          <p className="text-slate-600 leading-relaxed">
            Fíjate en las columnas Binario, Octal (2³) y Hexadecimal (2⁴): cada 3 bits binarios forman exactamente 1 dígito octal y cada 4 bits forman 1 dígito hexa.
          </p>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-1.5 shadow-xs">
          <span className="font-bold text-emerald-700 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Símbolos Mayores a 9
          </span>
          <p className="text-slate-600 leading-relaxed">
            Para bases &gt; 10 se usan letras alfabéticas consecutivas: A=10, B=11, C=12, D=13, E=14, F=15.
          </p>
        </div>
      </div>
    </div>
  );
};
