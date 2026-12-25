import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import type { DayMealEntry, Meal, MealSlot } from '../types';
import { calculateCaloriesFromMacros } from '../utils/foodSearch';
import { WorldFoodSearch } from './WorldFoodSearch';

interface QuickAddModalProps {
  date: string;
  initialSlot: MealSlot;
  meals: Meal[];
  onClose: () => void;
  onAdd: (entry: Omit<DayMealEntry, 'id'>) => void;
}

export function QuickAddModal({
  date,
  initialSlot,
  meals,
  onClose,
  onAdd,
}: QuickAddModalProps) {
  const [mode, setMode] = useState<'library' | 'world' | 'custom'>('world');
  const [selectedMealId, setSelectedMealId] = useState(meals[0]?.id ?? '');
  const [slot, setSlot] = useState<MealSlot>(initialSlot);
  const [servings, setServings] = useState(1);
  const [markEaten, setMarkEaten] = useState(true);

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🥗');
  const [protein, setProtein] = useState(25);
  const [carbs, setCarbs] = useState(35);
  const [fat, setFat] = useState(12);
  const [autoCalcKcal, setAutoCalcKcal] = useState(true);
  const [manualCalories, setManualCalories] = useState(() =>
    calculateCaloriesFromMacros(25, 35, 12)
  );

  const effectiveCalories = autoCalcKcal
    ? calculateCaloriesFromMacros(protein, carbs, fat)
    : manualCalories;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();

    if (mode === 'library') {
      const m = meals.find((x) => x.id === selectedMealId);
      if (!m) return;
      onAdd({
        date,
        mealId: m.id,
        name: m.name,
        emoji: m.emoji,
        calories: m.calories,
        protein: m.protein,
        carbs: m.carbs,
        fat: m.fat,
        slot,
        servings,
        eaten: markEaten,
        eatenAt: markEaten ? now : undefined,
      });
    } else if (mode === 'custom') {
      if (!name.trim()) return;
      onAdd({
        date,
        name: name.trim(),
        emoji: emoji || '🍽️',
        calories: Math.max(0, effectiveCalories),
        protein: Math.max(0, protein),
        carbs: Math.max(0, carbs),
        fat: Math.max(0, fat),
        slot,
        servings: 1,
        eaten: markEaten,
        eatenAt: markEaten ? now : undefined,
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Add Food / Meal</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-4">
          <button
            type="button"
            onClick={() => setMode('world')}
            className={`py-2 text-xs font-semibold rounded-lg transition ${
              mode === 'world'
                ? 'bg-white dark:bg-slate-700 shadow-xs'
                : 'text-slate-500'
            }`}
          >
            🌍 World DB
          </button>
          <button
            type="button"
            onClick={() => setMode('library')}
            disabled={meals.length === 0}
            className={`py-2 text-xs font-semibold rounded-lg transition ${
              mode === 'library'
                ? 'bg-white dark:bg-slate-700 shadow-xs'
                : 'text-slate-500'
            }`}
          >
            My Meals
          </button>
          <button
            type="button"
            onClick={() => setMode('custom')}
            className={`py-2 text-xs font-semibold rounded-lg transition ${
              mode === 'custom'
                ? 'bg-white dark:bg-slate-700 shadow-xs'
                : 'text-slate-500'
            }`}
          >
            Custom
          </button>
        </div>

        {mode === 'world' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Meal Slot
                </label>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value as MealSlot)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm capitalize"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack">Snack</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={markEaten}
                    onChange={(e) => setMarkEaten(e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-500"
                  />
                  <span>Eaten (+15 XP)</span>
                </label>
              </div>
            </div>

            <WorldFoodSearch
              actionLabel="Add to Day"
              onSelect={(food) => {
                onAdd({
                  date,
                  name: `${food.name} (${food.grams}g)`,
                  emoji: '🍽️',
                  calories: food.calories,
                  protein: food.protein,
                  carbs: food.carbs,
                  fat: food.fat,
                  slot,
                  servings: 1,
                  eaten: markEaten,
                  eatenAt: markEaten ? new Date().toISOString() : undefined,
                });
                onClose();
              }}
            />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'library' ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Meal
                  </label>
                  <select
                    value={selectedMealId}
                    onChange={(e) => setSelectedMealId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
                  >
                    {meals.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.emoji} {m.name} ({m.calories} kcal)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Slot
                    </label>
                    <select
                      value={slot}
                      onChange={(e) => setSlot(e.target.value as MealSlot)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm capitalize"
                    >
                      <option value="breakfast">Breakfast</option>
                      <option value="lunch">Lunch</option>
                      <option value="dinner">Dinner</option>
                      <option value="snack">Snack</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Servings
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      min="0.25"
                      max="10"
                      value={servings}
                      onChange={(e) =>
                        setServings(Number(e.target.value) || 1)
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={emoji}
                    onChange={(e) => setEmoji(e.target.value)}
                    maxLength={4}
                    className="w-14 text-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-2 text-lg"
                  />
                  <input
                    type="text"
                    placeholder="Food name (e.g., Turkey Wrap)"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-emerald-600 dark:text-emerald-400 mb-1">
                      Protein (g)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={protein}
                      onChange={(e) => setProtein(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-amber-600 dark:text-amber-400 mb-1">
                      Carbs (g)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={carbs}
                      onChange={(e) => setCarbs(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-rose-600 dark:text-rose-400 mb-1">
                      Fat (g)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={fat}
                      onChange={(e) => setFat(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Slot
                    </label>
                    <select
                      value={slot}
                      onChange={(e) => setSlot(e.target.value as MealSlot)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm capitalize"
                    >
                      <option value="breakfast">Breakfast</option>
                      <option value="lunch">Lunch</option>
                      <option value="dinner">Dinner</option>
                      <option value="snack">Snack</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Calories {autoCalcKcal && '(auto)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      disabled={autoCalcKcal}
                      value={effectiveCalories}
                      onChange={(e) =>
                        setManualCalories(Number(e.target.value))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm disabled:opacity-75"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoCalcKcal}
                    onChange={(e) => {
                      const next = e.target.checked;
                      if (!next) setManualCalories(effectiveCalories);
                      setAutoCalcKcal(next);
                    }}
                    className="w-3.5 h-3.5 rounded accent-emerald-500"
                  />
                  <span>
                    Auto-calculate calories from macros (P×4 + C×4 + F×9)
                  </span>
                </label>
              </div>
            )}

            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={markEaten}
                onChange={(e) => setMarkEaten(e.target.checked)}
                className="w-4 h-4 rounded accent-emerald-500"
              />
              <span>Mark as eaten immediately (+15 XP)</span>
            </label>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition"
            >
              <Plus className="w-4 h-4" />
              Add Meal
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
