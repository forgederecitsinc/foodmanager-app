import { ChefHat, ListOrdered, X } from 'lucide-react';
import { parseIngredientsList } from '../utils/grocery';

export interface MealDetailData {
  name: string;
  emoji: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servings?: number;
  notes?: string;
  instructions?: string[];
}

interface MealDetailModalProps {
  meal: MealDetailData;
  onClose: () => void;
  onEdit?: () => void;
}

export function MealDetailModal({
  meal,
  onClose,
  onEdit,
}: MealDetailModalProps) {
  const ingredients = parseIngredientsList(meal.notes);
  const steps = meal.instructions ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 shadow-xl max-h-[88vh] overflow-y-auto space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-3xl flex-shrink-0">{meal.emoji}</span>
            <div className="min-w-0">
              <h2 className="font-semibold text-base tracking-tight leading-snug">
                {meal.name}
              </h2>
              <div className="text-xs text-zinc-400 tabular-nums mt-0.5">
                <span className="font-medium text-zinc-700 dark:text-zinc-200">
                  {meal.calories} kcal
                </span>{' '}
                · P {meal.protein}g · C {meal.carbs}g · F {meal.fat}g
                {meal.servings && meal.servings !== 1
                  ? ` · ×${meal.servings}`
                  : ''}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Recipe / Ingredients Section */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <ChefHat className="w-3.5 h-3.5 text-emerald-500" />
            <span>Recipe &amp; Ingredients</span>
          </div>

          {ingredients.length === 0 ? (
            <p className="text-xs text-zinc-400 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 p-3 border border-zinc-200/60 dark:border-zinc-800">
              No ingredients listed yet.
            </p>
          ) : (
            <ul className="rounded-xl bg-zinc-50 dark:bg-zinc-800/50 p-3 border border-zinc-200/60 dark:border-zinc-800 space-y-1.5">
              {ingredients.map((ing, idx) => (
                <li
                  key={idx}
                  className="flex items-baseline gap-2 text-sm text-zinc-700 dark:text-zinc-200"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0 translate-y-[-1px]" />
                  <span>
                    {typeof ing.amount === 'number' && (
                      <span className="font-medium tabular-nums">
                        {ing.amount}
                        {ing.unit ? ing.unit : ''}{' '}
                      </span>
                    )}
                    {ing.name}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Instructions Section */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <ListOrdered className="w-3.5 h-3.5 text-emerald-500" />
            <span>Instructions</span>
          </div>

          {steps.length === 0 ? (
            <p className="text-xs text-zinc-400 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 p-3 border border-zinc-200/60 dark:border-zinc-800">
              No cooking instructions added yet.
            </p>
          ) : (
            <ol className="space-y-2">
              {steps.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 p-3 border border-zinc-200/60 dark:border-zinc-800 text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[11px] font-semibold flex items-center justify-center flex-shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        {onEdit && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit();
            }}
            className="w-full py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium transition"
          >
            Edit Recipe &amp; Instructions
          </button>
        )}
      </div>
    </div>
  );
}
