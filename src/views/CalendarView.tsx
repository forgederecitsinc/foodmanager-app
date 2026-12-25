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
import { getDayTotals, getResolvedMealsForDate } from '../utils/recurrence';

interface CalendarViewProps {
  state: AppState;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onToggleMeal: (item: ResolvedDayMeal) => void;
  onDeleteMeal: (item: ResolvedDayMeal) => void;
  onDeleteSeries: (seriesId: string) => void;
  onOpenSchedule: () => void;
  onOpenQuickAdd: (slot: MealSlot) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarView({
  state,
  selectedDate,
  onSelectDate,
  onToggleMeal,
  onDeleteMeal,
  onDeleteSeries,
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

  const describeSeries = (s: MealPlanSeries) => {
    const name =
      s.kind === 'template'
        ? state.templates.find((t) => t.id === s.templateId)?.name ??
          'Template'
        : state.meals.find((m) => m.id === s.mealId)?.name ?? 'Meal';
    const emoji =
      s.kind === 'template'
        ? state.templates.find((t) => t.id === s.templateId)?.emoji ?? '⚡'
        : state.meals.find((m) => m.id === s.mealId)?.emoji ?? '🍽️';
    const pattern =
      s.recurrence.type === 'once'
        ? `On ${s.startDate}`
        : `${s.recurrence.type} until ${s.recurrence.untilDate}`;
    return { name, emoji, pattern };
  };

  return (
    <div className="space-y-4">
      {/* Month Header */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => shiftMonth(-1)}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h2 className="font-bold text-base">{monthLabel}</h2>
            <button
              onClick={() => shiftMonth(1)}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={onOpenSchedule}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold transition shadow-xs"
          >
            <Repeat className="w-3.5 h-3.5" />
            Repeat Plan
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {WEEKDAYS.map((w) => (
            <div
              key={w}
              className="text-[11px] font-semibold text-slate-400 py-1"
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
                className={`relative flex flex-col items-center justify-center py-2 rounded-2xl text-xs transition ${
                  isSelected
                    ? 'bg-emerald-500 text-white font-bold shadow-xs'
                    : isToday
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold'
                      : inMonth
                        ? 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                        : 'text-slate-300 dark:text-slate-700'
                }`}
              >
                <span>{d.getDate()}</span>
                <div className="h-2 flex items-center gap-0.5 mt-0.5">
                  {totals.totalCount > 0 && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected
                          ? 'bg-white'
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
      <div className="rounded-3xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-sm">
              {formatReadableDate(selectedDate)}{' '}
              <span className="text-slate-400 font-normal text-xs">
                ({selectedDate})
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {selectedTotals.calories} / {selectedTotals.plannedCalories} kcal
              eaten
            </p>
          </div>
          <button
            onClick={() => onOpenQuickAdd('lunch')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500 hover:text-white text-xs font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Meal
          </button>
        </div>

        {selectedMeals.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400">
            Nothing scheduled for this day yet.
          </div>
        ) : (
          <div className="space-y-2">
            {selectedMeals.map((item) => (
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

      {/* Active Repeating Schedules */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 p-4 shadow-sm border border-slate-200/80 dark:border-slate-800">
        <h3 className="font-bold text-sm mb-3">Active Repeating Plans</h3>
        {state.series.length === 0 ? (
          <p className="text-xs text-slate-400">
            No repeating plans yet. Tap &ldquo;Repeat Plan&rdquo; above to
            schedule meals until a date.
          </p>
        ) : (
          <div className="space-y-2">
            {state.series.map((s) => {
              const info = describeSeries(s);
              return (
                <div
                  key={s.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl">{info.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">
                        {info.name}
                      </div>
                      <div className="text-xs text-slate-500 capitalize">
                        {info.pattern}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteSeries(s.id)}
                    aria-label="Delete schedule"
                    className="p-1.5 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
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
