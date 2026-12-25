import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Repeat,
  Trash2,
} from 'lucide-react';
import { MealRow } from '../components/MealRow';
import type {
  AppState,
  MealPlanSeries,
  MealSlot,
  ResolvedDayMeal,
} from '../types';
import {
  formatReadableDate,
  getMonthGridDays,
  getTodayKey,
  parseDateKey,
} from '../utils/date';
import {
  getDayTotals,
  getResolvedMealsForDate,
  getWeeklyRotationForDate,
} from '../utils/recurrence';

interface CalendarViewProps {
  state: AppState;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onToggleMeal: (item: ResolvedDayMeal) => void;
  onDeleteMeal: (item: ResolvedDayMeal) => void;
  onInspectMeal: (item: ResolvedDayMeal) => void;
  onDeleteSeries: (seriesId: string) => void;
  onToggleAutoRotation: () => void;
  onOpenSchedule: () => void;
  onOpenQuickAdd: (slot: MealSlot) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function CalendarView({
  state,
  selectedDate,
  onSelectDate,
  onToggleMeal,
  onDeleteMeal,
  onInspectMeal,
  onDeleteSeries,
  onToggleAutoRotation,
  onOpenSchedule,
  onOpenQuickAdd,
}: CalendarViewProps) {
  const initial = parseDateKey(selectedDate);
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const todayKey = getTodayKey();
  const gridDays = useMemo(
    () => getMonthGridDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    'en-US',
    { month: 'long', year: 'numeric' }
  );

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const selectedMeals = useMemo(
    () => getResolvedMealsForDate(state, selectedDate),
    [state, selectedDate]
  );
  const selectedTotals = getDayTotals(selectedMeals);
  const weekRotation = useMemo(
    () => getWeeklyRotationForDate(selectedDate),
    [selectedDate]
  );
  const autoEnabled = state.autoWeeklyRotation !== false;

  const describeSeries = (s: MealPlanSeries) => {
    const meal = state.meals.find((m) => m.id === s.mealId);
    const name = meal?.name ?? 'Meal';
    const emoji = meal?.emoji ?? '🍽️';
    const pattern =
      s.recurrence.type === 'once'
        ? `On ${s.startDate}`
        : `${s.recurrence.type} until ${s.recurrence.untilDate}`;
    return { name, emoji, pattern };
  };

  return (
    <div className="space-y-4">
      {/* Month Header */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900/80 p-4 border border-zinc-200/80 dark:border-zinc-800/80">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1">
            <button
              onClick={() => shiftMonth(-1)}
              className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h2 className="font-semibold text-sm tracking-tight px-1">
              {monthLabel}
            </h2>
            <button
              onClick={() => shiftMonth(1)}
              className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={onOpenSchedule}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:opacity-90 transition"
          >
            <Repeat className="w-3.5 h-3.5" />
            Schedule
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {WEEKDAYS.map((w) => (
            <div
              key={w}
              className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 py-1"
            >
              {w}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {gridDays.map((dateKey) => {
            const d = parseDateKey(dateKey);
            const inMonth = d.getMonth() === viewMonth;
            const isSelected = dateKey === selectedDate;
            const isToday = dateKey === todayKey;
            const dayMeals = getResolvedMealsForDate(state, dateKey);
            const totals = getDayTotals(dayMeals);
            const allEaten =
              totals.totalCount > 0 && totals.eatenCount === totals.totalCount;

            return (
              <button
                key={dateKey}
                onClick={() => onSelectDate(dateKey)}
                className={`relative flex flex-col items-center justify-center py-2 rounded-xl text-xs tabular-nums transition ${
                  isSelected
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold'
                    : isToday
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold'
                      : inMonth
                        ? 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200'
                        : 'text-zinc-300 dark:text-zinc-700'
                }`}
              >
                <span>{d.getDate()}</span>
                <div className="h-1.5 flex items-center gap-0.5 mt-0.5">
                  {totals.totalCount > 0 && (
                    <span
                      className={`w-1 h-1 rounded-full ${
                        isSelected
                          ? 'bg-emerald-400'
                          : allEaten
                            ? 'bg-emerald-500'
                            : 'bg-amber-400'
                      }`}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Detail */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900/80 p-4 border border-zinc-200/80 dark:border-zinc-800/80">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-semibold text-sm tracking-tight">
              {formatReadableDate(selectedDate)}{' '}
              <span className="text-zinc-400 font-normal text-xs">
                {selectedDate}
              </span>
            </h3>
            <p className="text-xs text-zinc-400 tabular-nums">
              {selectedTotals.calories} / {selectedTotals.plannedCalories} kcal
            </p>
          </div>
          <button
            onClick={() => onOpenQuickAdd('lunch')}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-500 hover:text-white text-xs font-medium transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>

        {selectedMeals.length === 0 ? (
          <div className="text-center py-6 text-xs text-zinc-400">
            Nothing scheduled for this day.
          </div>
        ) : (
          <div className="space-y-2">
            {selectedMeals.map((item) => (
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

      {/* Weekly Auto-Rotation Status */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900/80 p-4 border border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Weekly Rotation · Mon–Sun
          </div>
          <div className="text-sm font-semibold mt-0.5">
            {autoEnabled ? weekRotation.rotation.name : 'Paused'}
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleAutoRotation}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
            autoEnabled
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
          }`}
        >
          {autoEnabled ? 'Auto On' : 'Auto Off'}
        </button>
      </div>

      {/* Active Repeating Schedules */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900/80 p-4 border border-zinc-200/80 dark:border-zinc-800/80">
        <h3 className="font-semibold text-sm tracking-tight mb-3">
          Repeating Schedules
        </h3>
        {state.series.length === 0 ? (
          <p className="text-xs text-zinc-400">
            No repeating schedules yet.
          </p>
        ) : (
          <div className="space-y-2">
            {state.series.map((s) => {
              const info = describeSeries(s);
              return (
                <div
                  key={s.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-800"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg">{info.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {info.name}
                      </div>
                      <div className="text-xs text-zinc-400 capitalize">
                        {info.pattern}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteSeries(s.id)}
                    aria-label="Delete schedule"
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
