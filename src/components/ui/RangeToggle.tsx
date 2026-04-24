import React from 'react';
import type { ChartRange } from 'src/types/chart';

interface RangeToggleProps {
  value: ChartRange;
  onChange: (range: ChartRange) => void;
}

function RangeToggle({ value, onChange }: RangeToggleProps): React.JSX.Element {
  return (
    <div className="flex gap-2">
      <button
        onClick={() => onChange('weekly')}
        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
          value === 'weekly'
            ? 'bg-primary text-white'
            : 'bg-slate-200 dark:bg-slate-700 text-foreground hover:bg-slate-300 dark:hover:bg-slate-600'
        }`}
      >
        Minggu Ini
      </button>
      <button
        onClick={() => onChange('monthly')}
        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
          value === 'monthly'
            ? 'bg-primary text-white'
            : 'bg-slate-200 dark:bg-slate-700 text-foreground hover:bg-slate-300 dark:hover:bg-slate-600'
        }`}
      >
        Bulan Ini
      </button>
    </div>
  );
}

export default RangeToggle;
