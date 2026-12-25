import type { DailyGoals } from '../types';

interface CalorieRingProps {
  eaten: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  plannedCalories: number;
  goals: DailyGoals;
}

export function CalorieRing({
  eaten,
  plannedCalories,
  goals,
}: CalorieRingProps) {
  const radius = 58;
  const stroke = 10;
  const normRadius = radius - stroke / 2;
  const circumference = normRadius * 2 * Math.PI;
  const ratio = goals.calories > 0 ? eaten.calories / goals.calories : 0;
  const clamped = Math.min(1, Math.max(0, ratio));
  const strokeDashoffset = circumference - clamped * circumference;
  const remaining = goals.calories - eaten.calories;
  const isOver = remaining < 0;

  const macros = [
    {
      label: 'Protein',
      value: eaten.protein,
      target: goals.protein,
      barColor: 'bg-emerald-500',
      textColor: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Carbs',
      value: eaten.carbs,
      target: goals.carbs,
      barColor: 'bg-amber-500',
      textColor: 'text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Fat',
      value: eaten.fat,
      target: goals.fat,
      barColor: 'bg-rose-500',
      textColor: 'text-rose-600 dark:text-rose-400',
    },
  ];

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 shadow-sm border border-slate-200/80 dark:border-slate-800">
      <div className="flex items-center gap-6">
        <div className="relative flex-shrink-0 w-[124px] h-[124px] flex items-center justify-center">
          <svg
            height={radius * 2}
            width={radius * 2}
            className="-rotate-90 transform"
          >
            <circle
              stroke="currentColor"
              className="text-slate-100 dark:text-slate-800"
              fill="transparent"
              strokeWidth={stroke}
              r={normRadius}
              cx={radius}
              cy={radius}
            />
            <circle
              stroke="currentColor"
              className={
                isOver
                  ? 'text-rose-500 transition-all duration-500'
                  : 'text-emerald-500 transition-all duration-500'
              }
              fill="transparent"
              strokeWidth={stroke}
              strokeDasharray={`${circumference} ${circumference}`}
              style={{ strokeDashoffset }}
              strokeLinecap="round"
              r={normRadius}
              cx={radius}
              cy={radius}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold tracking-tight">
              {Math.abs(remaining)}
            </span>
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isOver ? 'kcal over' : 'kcal left'}
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-3">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">Eaten</span>
            <span className="font-semibold">
              {eaten.calories}{' '}
              <span className="text-slate-400 font-normal">
                / {goals.calories} kcal
              </span>
            </span>
          </div>
          {plannedCalories > 0 && (
            <div className="flex items-baseline justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Planned for day</span>
              <span>{plannedCalories} kcal</span>
            </div>
          )}

          <div className="space-y-2 pt-1">
            {macros.map((m) => {
              const pct = Math.min(
                100,
                m.target > 0 ? Math.round((m.value / m.target) * 100) : 0
              );
              return (
                <div key={m.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className={`font-medium ${m.textColor}`}>
                      {m.label}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {m.value}g / {m.target}g
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${m.barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
