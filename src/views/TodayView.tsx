import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flame,
  Minus,
  Plus,
  Repeat,
  Trophy,
} from 'lucide-react';
import { CalorieRing } from '../components/CalorieRing';
import { MealRow } from '../components/MealRow';
import type { MealSlot, ResolvedDayMeal } from '../types';
import type { GamificationStats } from '../utils/gamification';
import { addDays, formatReadableDate, getTodayKey } from '../utils/date';
import { getDayTotals } from '../utils/recurrence';

interface TodayViewProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  resolvedMeals: ResolvedDayMeal[];
  goals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    waterGlasses?: number;
  };
  waterCount: number;
  onChangeWater: (glasses: number) => void;
  stats: GamificationStats;
  onToggleMeal: (item: ResolvedDayMeal) => void;
  onDeleteMeal: (item: ResolvedDayMeal) => void;
  onInspectMeal: (item: ResolvedDayMeal) => void;
  onOpenQuickAdd: (slot: MealSlot) => void;
  onOpenSchedule: () => void;
}

const SLOTS: Array<{ id: MealSlot; label: string }> = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
];

export function TodayView({
  selectedDate,
  onSelectDate,
  resolvedMeals,
  goals,
  waterCount,
  onChangeWater,
  stats,
  onToggleMeal,
  onDeleteMeal,
  onInspectMeal,
  onOpenQuickAdd,
  onOpenSchedule,
}: TodayViewProps) {
  const totals = getDayTotals(resolvedMeals);
  const todayKey = getTodayKey();
  const isAllDone =
    totals.totalCount > 0 && totals.eatenCount === totals.totalCount;
  const waterGoal = goals.waterGlasses ?? 8;
  const waterMet = waterCount >= waterGoal;
  const waterPct = Math.min(
    100,
    waterGoal > 0 ? Math.round((waterCount / waterGoal) * 100) : 0
  );

  return (
    <div className="space-y-4">
      {/* Date & Status Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            onClick={() => onSelectDate(addDays(selectedDate, -1))}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            aria-label="Previous day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => onSelectDate(todayKey)}
            className="px-2.5 py-1 rounded-lg font-semibold text-sm tracking-tight hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            {formatReadableDate(selectedDate)}
          </button>
          <button
            onClick={() => onSelectDate(addDays(selectedDate, 1))}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            aria-label="Next day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 text-xs font-medium tabular-nums">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>{stats.currentStreak}d</span>
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 text-xs font-medium tabular-nums">
            <Trophy className="w-3.5 h-3.5 text-emerald-500" />
            <span>Lv.{stats.levelInfo.level}</span>
          </div>
        </div>
      </div>

      {/* Calorie Ring + Macro Bars */}
      <CalorieRing
        eaten={{
          calories: totals.calories,
          protein: totals.protein,
          carbs: totals.carbs,
          fat: totals.fat,
        }}
        plannedCalories={totals.plannedCalories}
        goals={goals}
      />

      {/* Minimal Water Tracker */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900/80 px-4 py-3 border border-zinc-200/80 dark:border-zinc-800/80">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Droplets
              className={`w-4 h-4 ${
                waterMet ? 'text-sky-500' : 'text-zinc-400'
              }`}
            />
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-semibold tracking-tight">
                  Water
                </span>
                <span className="text-xs text-zinc-400 tabular-nums">
                  {waterCount} / {waterGoal} glasses ({waterCount * 250}ml)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {waterMet && (
              <span className="text-[11px] font-medium text-sky-600 dark:text-sky-400 mr-1">
                +15 XP
              </span>
            )}
            <button
              type="button"
              onClick={() => onChangeWater(Math.max(0, waterCount - 1))}
              aria-label="Remove glass of water"
              className="w-7 h-7 rounded-full border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChangeWater(waterCount + 1)}
              aria-label="Add glass of water"
              className="w-7 h-7 rounded-full bg-sky-500 hover:bg-sky-600 text-white flex items-center justify-center transition"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="h-1 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden mt-2.5">
          <div
            className="h-full rounded-full bg-sky-500 transition-all duration-300"
            style={{ width: `${waterPct}%` }}
          />
        </div>
      </div>

      {/* Status / Schedule CTA */}
      {isAllDone ? (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-3.5 py-2.5 flex items-center justify-between text-xs font-medium">
          <span>All scheduled meals completed</span>
          <span className="font-semibold">+25 XP bonus</span>
        </div>
      ) : (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-zinc-400 tabular-nums">
            {totals.eatenCount} of {totals.totalCount} eaten
          </span>
          <button
            onClick={onOpenSchedule}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            <Repeat className="w-3.5 h-3.5" />
            Schedule repeating
          </button>
        </div>
      )}

      {/* Meal Slots */}
      <div className="space-y-3">
        {SLOTS.map((slot) => {
          const slotMeals = resolvedMeals.filter((m) => m.slot === slot.id);
          const slotCals = slotMeals
            .filter((m) => m.eaten)
            .reduce((s, m) => s + m.calories, 0);

          return (
            <div
              key={slot.id}
              className="rounded-2xl bg-white dark:bg-zinc-900/80 p-4 border border-zinc-200/80 dark:border-zinc-800/80"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-baseline gap-2">
                  <h3 className="font-semibold text-sm tracking-tight">
                    {slot.label}
                  </h3>
                  {slotCals > 0 && (
                    <span className="text-xs text-zinc-400 tabular-nums">
                      {slotCals} kcal
                    </span>
                  )}
                </div>
                <button
                  onClick={() => onOpenQuickAdd(slot.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-500 hover:text-white text-xs font-medium transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              {slotMeals.length === 0 ? (
                <p className="text-xs text-zinc-400 py-1">
                  Nothing planned for {slot.label.toLowerCase()}.
                </p>
              ) : (
                <div className="space-y-2">
                  {slotMeals.map((item) => (
                    <MealRow
                      key={item.key}
                      item={item}
                      onToggle={onToggleMeal}
                      onDelete={onDeleteMeal}
                      onInspect={onInspectMeal}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
