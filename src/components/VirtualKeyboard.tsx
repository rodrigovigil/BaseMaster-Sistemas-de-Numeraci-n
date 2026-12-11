import React from 'react';
import { Delete, CornerDownLeft } from 'lucide-react';
import { getValidCharsForBase } from '../utils/baseConverter';

interface VirtualKeyboardProps {
  base: number;
  value: string;
  onChange: (newVal: string) => void;
  onSubmit?: () => void;
  allowComma?: boolean;
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  base,
  value,
  onChange,
  onSubmit,
  allowComma = true
}) => {
  const validChars = getValidCharsForBase(base);

  const handleKeyPress = (char: string) => {
    onChange(value + char);
  };

  const handleDelete = () => {
    if (value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const handleComma = () => {
    if (!value.includes(',') && !value.includes('.')) {
      onChange(value === '' ? '0,' : value + ',');
    }
  };

  return (
    <div id="virtual-keyboard-container" className="p-3 bg-slate-100 border border-slate-200 rounded-xl shadow-sm">
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-xs font-semibold text-indigo-700 uppercase tracking-wider">
          Teclado para Base {base} ({validChars.length} símbolos permitidos)
        </span>
        <span className="text-xs text-slate-500 font-mono">
          {validChars[0]}...{validChars[validChars.length - 1]}
        </span>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-1.5">
        {validChars.map((char) => (
          <button
            key={char}
            type="button"
            id={`vk-btn-${char}`}
            onClick={() => handleKeyPress(char)}
            className="h-11 font-mono text-base font-bold bg-white hover:bg-indigo-600 hover:text-white text-slate-800 border border-slate-300 rounded-lg transition-colors flex items-center justify-center active:scale-95 shadow-xs"
          >
            {char}
          </button>
        ))}

        {allowComma && (
          <button
            type="button"
            id="vk-btn-comma"
            onClick={handleComma}
            className="h-11 font-mono text-base font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg transition-colors flex items-center justify-center active:scale-95"
            title="Coma decimal"
          >
            ,
          </button>
        )}

        <button
          type="button"
          id="vk-btn-delete"
          onClick={handleDelete}
          className="h-11 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg transition-colors flex items-center justify-center active:scale-95"
          title="Borrar último dígito"
        >
          <Delete className="w-4 h-4" />
        </button>

        {onSubmit && (
          <button
            type="button"
            id="vk-btn-submit"
            onClick={onSubmit}
            className="col-span-2 h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
          >
            <span>Verificar</span>
            <CornerDownLeft className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
