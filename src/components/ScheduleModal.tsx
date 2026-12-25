import { useState } from 'react';
import { X, Repeat, Calendar as CalIcon } from 'lucide-react';
import type {
  DayTemplate,
  Meal,
  MealPlanSeries,
  MealSlot,
  RecurrenceType,
} from '../types';
import { addDays } from '../utils/date';

interface ScheduleModalProps {
  initialDate: string;
  meals: Meal[];
  templates: DayTemplate[];
  onClose: () => void;
  onSave: (series: Omit<MealPlanSeries, 'id' | 'excludedDates'>) => void;
}

const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function ScheduleModal({
  initialDate,
  meals,
  templates,
  onClose,
  onSave,
}: ScheduleModalProps) {
  const [kind, setKind] = useState<'meal' | 'template'>(
    templates.length > 0 ? 'template' : 'meal'
  );
  const [mealId, setMealId] = useState(meals[0]?.id ?? '');
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? '');
  const [slot, setSlot] = useState<MealSlot>(
    meals[0]?.defaultSlot ?? 'lunch'
  );
  const [servings, setServings] = useState(1);
  const [startDate, setStartDate] = useState(initialDate);
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType>('daily');
  const [weekdays, setWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [untilDate, setUntilDate] = useState(addDays(initialDate, 13));

  const toggleWeekday = (day: number) => {
    setWeekdays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (kind === 'meal' && !mealId) return;
    if (kind === 'template' && !templateId) return;

    const effectiveUntil =
      recurrenceType === 'once'
        ? startDate
        : untilDate < startDate
          ? startDate
          : untilDate;

    onSave({
      kind,
      mealId: kind === 'meal' ? mealId : undefined,
      templateId: kind === 'template' ? templateId : undefined,
      slot: kind === 'meal' ? slot : undefined,
      servings,
      startDate,
      recurrence: {
        type: recurrenceType,
        weekdays: recurrenceType === 'weekdays' ? weekdays : undefined,
        untilDate: effectiveUntil,
      },
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Repeat className="w-5 h-5 text-emerald-500" />
            <h2 className="text-lg font-bold">Schedule Meal Plan</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setKind('template')}
              disabled={templates.length === 0}
              className={`py-2 text-sm font-medium rounded-lg transition ${
                kind === 'template'
                  ? 'bg-white dark:bg-slate-700 shadow-xs'
                  : 'text-slate-500'
              } disabled:opacity-40`}
            >
              Full Day Template
            </button>
            <button
              type="button"
              onClick={() => setKind('meal')}
              disabled={meals.length === 0}
              className={`py-2 text-sm font-medium rounded-lg transition ${
                kind === 'meal'
                  ? 'bg-white dark:bg-slate-700 shadow-xs'
                  : 'text-slate-500'
              } disabled:opacity-40`}
            >
              Single Meal
            </button>
          </div>

          {kind === 'template' ? (
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Day Template
              </label>
              <select
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.emoji} {t.name} ({t.items.length} meals)
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Meal
                </label>
                <select
                  value={mealId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setMealId(nextId);
                    const m = meals.find((x) => x.id === nextId);
                    if (m) setSlot(m.defaultSlot);
                  }}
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
                    onChange={(e) => setServings(Number(e.target.value) || 1)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Repeat Pattern
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  ['once', 'Once'],
                  ['daily', 'Daily'],
                  ['weekly', 'Weekly'],
                  ['weekdays', 'Custom'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRecurrenceType(val)}
                  className={`py-2 rounded-xl text-xs font-medium border transition ${
                    recurrenceType === val
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {recurrenceType === 'weekdays' && (
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">
                Select Days
              </label>
              <div className="flex justify-between gap-1">
                {WEEKDAY_LABELS.map((lbl, idx) => {
                  const active = weekdays.includes(idx);
                  return (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => toggleWeekday(idx)}
                      className={`w-9 h-9 rounded-full text-xs font-semibold transition ${
                        active
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Start Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            </div>
            {recurrenceType !== 'once' && (
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Repeat Until
                </label>
                <input
                  type="date"
                  min={startDate}
                  value={untilDate}
                  onChange={(e) => setUntilDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition"
          >
            <CalIcon className="w-4 h-4" />
            Add to Calendar
          </button>
        </form>
      </div>
    </div>
  );
}
