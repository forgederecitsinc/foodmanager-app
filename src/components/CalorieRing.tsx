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
  const radius = 52;
  const stroke = 7;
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
    },
    {
      label: 'Carbs',
      value: eaten.carbs,
      target: goals.carbs,
      barColor: 'bg-amber-500',
    },
    {
      label: 'Fat',
      value: eaten.fat,
      target: goals.fat,
      barColor: 'bg-rose-500',
    },
  ];

  return (
    <div className="rounded-2xl bg-white dark:bg-zinc-900/80 p-5 border border-zinc-200/80 dark:border-zinc-800/80">
      <div className="flex items-center gap-6">
        <div className="relative flex-shrink-0 w-[112px] h-[112px] flex items-center justify-center">
          <svg
            height={radius * 2}
            width={radius * 2}
            className="-rotate-90 transform"
          >
            <circle
              stroke="currentColor"
              className="text-zinc-100 dark:text-zinc-800"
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
            <span className="text-2xl font-semibold tracking-tight tabular-nums">
              {Math.abs(remaining)}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
              {isOver ? 'over' : 'left'}
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-3">
          <div className="flex items-baseline justify-between text-xs">
            <span className="text-zinc-400 uppercase tracking-wider font-medium text-[10px]">
              Intake
            </span>
            <span className="font-semibold tabular-nums text-sm">
              {eaten.calories}{' '}
              <span className="text-zinc-400 font-normal text-xs">
                / {goals.calories} kcal
              </span>
            </span>
          </div>
          {plannedCalories > 0 && (
            <div className="flex items-baseline justify-between text-[11px] text-zinc-400 -mt-1.5">
              <span>Scheduled</span>
              <span className="tabular-nums">{plannedCalories} kcal</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 pt-1">
            {macros.map((m) => {
              const pct = Math.min(
                100,
                m.target > 0 ? Math.round((m.value / m.target) * 100) : 0
              );
              return (
                <div key={m.label}>
                  <div className="text-[10px] font-medium text-zinc-400 mb-0.5">
                    {m.label}
                  </div>
                  <div className="text-xs font-semibold tabular-nums mb-1.5">
                    {m.value}
                    <span className="text-zinc-400 font-normal">/{m.target}g</span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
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
