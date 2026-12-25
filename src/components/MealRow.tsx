import { Check, Trash2, Sparkles } from 'lucide-react';
import type { ResolvedDayMeal } from '../types';

interface MealRowProps {
  item: ResolvedDayMeal;
  onToggle: (item: ResolvedDayMeal) => void;
  onDelete: (item: ResolvedDayMeal) => void;
}

export function MealRow({ item, onToggle, onDelete }: MealRowProps) {
  return (
    <div
      className={`group flex items-center gap-3 p-3 rounded-2xl border transition ${
        item.eaten
          ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-900/60'
          : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200/60 dark:border-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600'
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(item)}
        aria-label={item.eaten ? 'Unmark eaten' : 'Mark eaten'}
        className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
          item.eaten
            ? 'bg-emerald-500 border-emerald-500 text-white scale-105'
            : 'border-slate-300 dark:border-slate-600 hover:border-emerald-400'
        }`}
      >
        {item.eaten && <Check className="w-3.5 h-3.5 stroke-[3]" />}
      </button>

      <div className="text-2xl flex-shrink-0 select-none">{item.emoji}</div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-medium text-sm truncate ${
              item.eaten
                ? 'line-through text-slate-500 dark:text-slate-400'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {item.name}
          </span>
          {item.servings !== 1 && (
            <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
              ×{item.servings}
            </span>
          )}
          {item.source === 'series' && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 font-medium">
              Plan
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {item.calories} kcal
          </span>
          <span>•</span>
          <span>P {item.protein}g</span>
          <span>C {item.carbs}g</span>
          <span>F {item.fat}g</span>
        </div>
      </div>

      {item.eaten && (
        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
          <Sparkles className="w-3 h-3" /> +15 XP
        </span>
      )}

      <button
        type="button"
        onClick={() => onDelete(item)}
        aria-label="Remove meal"
        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition opacity-70 group-hover:opacity-100"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
