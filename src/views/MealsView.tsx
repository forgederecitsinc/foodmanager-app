import { useState } from 'react';
import { Plus, Trash2, Edit2, X, Globe } from 'lucide-react';
import {
  MealDetailModal,
  type MealDetailData,
} from '../components/MealDetailModal';
import { WorldFoodSearch } from '../components/WorldFoodSearch';
import type { Meal, MealSlot } from '../types';
import { uid } from '../store/useAppState';
import { calculateCaloriesFromMacros } from '../utils/foodSearch';

interface MealsViewProps {
  meals: Meal[];
  onSaveMeal: (meal: Meal) => void;
  onDeleteMeal: (id: string) => void;
}

export function MealsView({
  meals,
  onSaveMeal,
  onDeleteMeal,
}: MealsViewProps) {
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [inspectingMeal, setInspectingMeal] = useState<Meal | null>(null);
  const [autoCalcKcal, setAutoCalcKcal] = useState(true);
  const [showWorldSearch, setShowWorldSearch] = useState(false);

  const openNewMeal = () => {
    setAutoCalcKcal(true);
    setShowWorldSearch(false);
    setEditingMeal({
      id: uid('meal'),
      name: '',
      emoji: '🥗',
      calories: calculateCaloriesFromMacros(30, 40, 12),
      protein: 30,
      carbs: 40,
      fat: 12,
      defaultSlot: 'lunch',
      notes: '',
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="font-semibold text-sm tracking-tight">
          My Meals <span className="text-zinc-400 font-normal">({meals.length})</span>
        </h2>
        <button
          onClick={openNewMeal}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:opacity-90 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          New Meal
        </button>
      </div>

      <div className="space-y-2">
        {meals.map((m) => (
          <div
            key={m.id}
            className="flex items-center justify-between p-3 rounded-2xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 transition"
          >
            <button
              type="button"
              onClick={() => setInspectingMeal(m)}
              className="flex items-center gap-3 min-w-0 flex-1 text-left"
            >
              <span className="text-xl">{m.emoji}</span>
              <div className="min-w-0">
                <div className="font-medium text-sm truncate">{m.name}</div>
                <div className="text-xs text-zinc-400 tabular-nums">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    {m.calories} kcal
                  </span>{' '}
                  · P {m.protein}g · C {m.carbs}g · F {m.fat}g
                </div>
              </div>
            </button>
            <div className="flex items-center gap-0.5">
              <button
                onClick={() => {
                  setAutoCalcKcal(true);
                  setShowWorldSearch(false);
                  setEditingMeal(m);
                }}
                className="p-2 rounded-lg text-zinc-400 hover:text-emerald-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDeleteMeal(m.id)}
                className="p-2 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Meal Editor Modal */}
      {editingMeal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editingMeal.name.trim()) return;
              const finalCalories = autoCalcKcal
                ? calculateCaloriesFromMacros(
                    editingMeal.protein,
                    editingMeal.carbs,
                    editingMeal.fat
                  )
                : editingMeal.calories;
              onSaveMeal({
                ...editingMeal,
                name: editingMeal.name.trim(),
                calories: finalCalories,
              });
              setEditingMeal(null);
            }}
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xl space-y-3 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Meal Details</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowWorldSearch((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {showWorldSearch ? 'Hide Search' : 'World Food DB'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingMeal(null)}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showWorldSearch && (
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <WorldFoodSearch
                  actionLabel="Fill Meal Nutrition"
                  onSelect={(food) => {
                    setAutoCalcKcal(false);
                    setEditingMeal({
                      ...editingMeal,
                      name: editingMeal.name || `${food.name} (${food.grams}g)`,
                      calories: food.calories,
                      protein: food.protein,
                      carbs: food.carbs,
                      fat: food.fat,
                    });
                    setShowWorldSearch(false);
                  }}
                />
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                maxLength={4}
                value={editingMeal.emoji}
                onChange={(e) =>
                  setEditingMeal({ ...editingMeal, emoji: e.target.value })
                }
                className="w-14 text-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-2 text-lg"
              />
              <input
                type="text"
                required
                placeholder="Meal name"
                value={editingMeal.name}
                onChange={(e) =>
                  setEditingMeal({ ...editingMeal, name: e.target.value })
                }
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs text-emerald-600 mb-1">
                  Protein (g)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editingMeal.protein}
                  onChange={(e) => {
                    const protein = Number(e.target.value);
                    setEditingMeal({
                      ...editingMeal,
                      protein,
                      calories: autoCalcKcal
                        ? calculateCaloriesFromMacros(
                            protein,
                            editingMeal.carbs,
                            editingMeal.fat
                          )
                        : editingMeal.calories,
                    });
                  }}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-amber-600 mb-1">
                  Carbs (g)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editingMeal.carbs}
                  onChange={(e) => {
                    const carbs = Number(e.target.value);
                    setEditingMeal({
                      ...editingMeal,
                      carbs,
                      calories: autoCalcKcal
                        ? calculateCaloriesFromMacros(
                            editingMeal.protein,
                            carbs,
                            editingMeal.fat
                          )
                        : editingMeal.calories,
                    });
                  }}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-rose-600 mb-1">
                  Fat (g)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editingMeal.fat}
                  onChange={(e) => {
                    const fat = Number(e.target.value);
                    setEditingMeal({
                      ...editingMeal,
                      fat,
                      calories: autoCalcKcal
                        ? calculateCaloriesFromMacros(
                            editingMeal.protein,
                            editingMeal.carbs,
                            fat
                          )
                        : editingMeal.calories,
                    });
                  }}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Default Slot
                </label>
                <select
                  value={editingMeal.defaultSlot}
                  onChange={(e) =>
                    setEditingMeal({
                      ...editingMeal,
                      defaultSlot: e.target.value as MealSlot,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm capitalize"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Calories {autoCalcKcal && '(auto)'}
                </label>
                <input
                  type="number"
                  min="0"
                  disabled={autoCalcKcal}
                  value={
                    autoCalcKcal
                      ? calculateCaloriesFromMacros(
                          editingMeal.protein,
                          editingMeal.carbs,
                          editingMeal.fat
                        )
                      : editingMeal.calories
                  }
                  onChange={(e) =>
                    setEditingMeal({
                      ...editingMeal,
                      calories: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm disabled:opacity-75"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
              <input
                type="checkbox"
                checked={autoCalcKcal}
                onChange={(e) => setAutoCalcKcal(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-emerald-500"
              />
              <span>Auto-calculate calories from macros (P×4 + C×4 + F×9)</span>
            </label>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">
                Ingredients (used for Recipe &amp; Grocery List)
              </label>
              <input
                type="text"
                placeholder="e.g., 200g chicken thighs, 150g quinoa, 100g tomatoes"
                value={editingMeal.notes ?? ''}
                onChange={(e) =>
                  setEditingMeal({ ...editingMeal, notes: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">
                Instructions (one step per line)
              </label>
              <textarea
                rows={3}
                placeholder="Step 1: Season chicken...&#10;Step 2: Sear 5 minutes per side..."
                value={(editingMeal.instructions ?? []).join('\n')}
                onChange={(e) =>
                  setEditingMeal({
                    ...editingMeal,
                    instructions: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm transition"
            >
              Save Meal
            </button>
          </form>
        </div>
      )}
      {/* Recipe & Instructions Modal */}
      {inspectingMeal && (
        <MealDetailModal
          meal={inspectingMeal as MealDetailData}
          onClose={() => setInspectingMeal(null)}
          onEdit={() => {
            setAutoCalcKcal(true);
            setShowWorldSearch(false);
            setEditingMeal(inspectingMeal);
          }}
        />
      )}
    </div>
  );
}
