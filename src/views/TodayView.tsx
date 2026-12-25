import {
  ChevronLeft,
  ChevronRight,
  Flame,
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
  goals: { calories: number; protein: number; carbs: number; fat: number };
  stats: GamificationStats;
  onToggleMeal: (item: ResolvedDayMeal) => void;
  onDeleteMeal: (item: ResolvedDayMeal) => void;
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
  stats,
  onToggleMeal,
  onDeleteMeal,
  onOpenQuickAdd,
  onOpenSchedule,
}: TodayViewProps) {
  const totals = getDayTotals(resolvedMeals);
  const todayKey = getTodayKey();
  const isAllDone =
    totals.totalCount > 0 && totals.eatenCount === totals.totalCount;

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
