import { useState } from 'react';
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

const SLOTS: Array<{ id: MealSlot; label: string; emoji: string }> = [
  { id: 'breakfast', label: 'Breakfast', emoji: '🌅' },
  { id: 'lunch', label: 'Lunch', emoji: '☀️' },
  { id: 'dinner', label: 'Dinner', emoji: '🌙' },
  { id: 'snack', label: 'Snacks', emoji: '🍎' },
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
  const [showAllSlots] = useState(true);
  const totals = getDayTotals(resolvedMeals);
  const todayKey = getTodayKey();
  const isAllDone =
    totals.totalCount > 0 && totals.eatenCount === totals.totalCount;

  return (
    <div className="space-y-4">
      {/* Top Gamification & Date Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onSelectDate(addDays(selectedDate, -1))}
            className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            aria-label="Previous day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => onSelectDate(todayKey)}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            {formatReadableDate(selectedDate)}
          </button>
          <button
            onClick={() => onSelectDate(addDays(selectedDate, 1))}
            className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            aria-label="Next day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold">
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>{stats.currentStreak}d</span>
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
            <Trophy className="w-3.5 h-3.5" />
            <span>Lv.{stats.levelInfo.level}</span>
          </div>
        </div>
      </div>

      {/* Lifesum-style Calorie Ring + Macro Bars */}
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

      {/* Full day completion banner or quick schedule CTA */}
      {isAllDone ? (
        <div className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-3.5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🎉</span>
            <div>
              <div className="text-sm font-bold">Day Complete!</div>
              <div className="text-xs text-emerald-50">
                All planned meals eaten (+25 XP daily bonus)
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {totals.eatenCount} of {totals.totalCount} meals eaten
          </span>
          <button
            onClick={onOpenSchedule}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            <Repeat className="w-3.5 h-3.5" />
            Schedule repeating plan
          </button>
        </div>
      )}

      {/* Meal Slots */}
      {showAllSlots && (
        <div className="space-y-3">
          {SLOTS.map((slot) => {
            const slotMeals = resolvedMeals.filter((m) => m.slot === slot.id);
            const slotCals = slotMeals
              .filter((m) => m.eaten)
              .reduce((s, m) => s + m.calories, 0);

            return (
              <div
                key={slot.id}
                className="rounded-3xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-200/80 dark:border-slate-800"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{slot.emoji}</span>
                    <h3 className="font-bold text-sm">{slot.label}</h3>
                    {slotCals > 0 && (
                      <span className="text-xs text-slate-400 font-medium">
                        {slotCals} kcal
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => onOpenQuickAdd(slot.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500 hover:text-white text-xs font-semibold transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>

                {slotMeals.length === 0 ? (
                  <p className="text-xs text-slate-400 py-1">
                    No meals planned for {slot.label.toLowerCase()}.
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
      )}
    </div>
  );
}
