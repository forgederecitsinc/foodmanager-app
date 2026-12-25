import { Check, Trash2 } from 'lucide-react';
import type { ResolvedDayMeal } from '../types';

interface MealRowProps {
  item: ResolvedDayMeal;
  onToggle: (item: ResolvedDayMeal) => void;
  onDelete: (item: ResolvedDayMeal) => void;
  onInspect?: (item: ResolvedDayMeal) => void;
}

export function MealRow({ item, onToggle, onDelete, onInspect }: MealRowProps) {
  return (
    <div
      className={`group flex items-center gap-3 py-2.5 px-3 rounded-xl border transition ${
        item.eaten
          ? 'bg-zinc-50/80 dark:bg-zinc-800/30 border-zinc-200/50 dark:border-zinc-800/60 opacity-65'
          : 'bg-white dark:bg-zinc-900/60 border-zinc-200/80 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(item)}
        aria-label={item.eaten ? 'Unmark eaten' : 'Mark eaten'}
        className={`flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center transition ${
          item.eaten
            ? 'bg-emerald-500 border-emerald-500 text-white'
            : 'border-zinc-300 dark:border-zinc-600 hover:border-emerald-500'
        }`}
      >
        {item.eaten && <Check className="w-3 h-3 stroke-[2.5]" />}
      </button>

      <button
        type="button"
        onClick={() => onInspect?.(item)}
        className="flex-1 min-w-0 flex items-center gap-3 text-left"
      >
        <span className="text-lg flex-shrink-0 select-none">{item.emoji}</span>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-medium text-sm truncate ${
                item.eaten
                  ? 'line-through text-zinc-400'
                  : 'text-zinc-900 dark:text-zinc-100'
              }`}
            >
              {item.name}
            </span>
            {item.servings !== 1 && (
              <span className="text-[11px] text-zinc-400 tabular-nums">
                ×{item.servings}
              </span>
            )}
          </div>
          <div className="text-[11px] text-zinc-400 tabular-nums mt-0.5">
            P {item.protein}g · C {item.carbs}g · F {item.fat}g
          </div>
        </div>

        <div className="text-xs font-semibold tabular-nums text-zinc-700 dark:text-zinc-300 flex-shrink-0">
          {item.calories} kcal
        </div>
      </button>

      <button
        type="button"
        onClick={() => onDelete(item)}
        aria-label="Remove meal"
        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition opacity-0 group-hover:opacity-100 focus:opacity-100"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
