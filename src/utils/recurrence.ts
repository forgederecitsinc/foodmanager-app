import { WEEKLY_ROTATIONS, type WeeklyRotation } from '../data/defaults';
import type {
  AppState,
  Meal,
  MealPlanSeries,
  MealSlot,
  ResolvedDayMeal,
} from '../types';
import {
  getMondayDayIndex,
  getMondayWeekIndex,
  getWeekday,
  parseDateKey,
} from './date';

export function getWeeklyRotationForDate(dateKey: string): {
  weekIndex: number;
  rotation: WeeklyRotation;
  dayIndex: number;
} {
  const rawWeek = getMondayWeekIndex(dateKey);
  const len = WEEKLY_ROTATIONS.length;
  const weekIndex = ((rawWeek % len) + len) % len;
  return {
    weekIndex,
    rotation: WEEKLY_ROTATIONS[weekIndex],
    dayIndex: getMondayDayIndex(dateKey),
  };
}

export function makeOccurrenceKey(
  date: string,
  seriesId: string,
  slot: MealSlot,
  mealId: string,
  index = 0
): string {
  return `${date}::${seriesId}::${slot}::${mealId}::${index}`;
}

export function seriesMatchesDate(series: MealPlanSeries, dateKey: string): boolean {
  if (dateKey < series.startDate) return false;
  if (dateKey > series.recurrence.untilDate) return false;
  if (series.excludedDates.includes(dateKey)) return false;

  const { type, weekdays } = series.recurrence;
  if (type === 'once') {
    return dateKey === series.startDate;
  }
  if (type === 'daily') {
    return true;
  }
  if (type === 'weekly') {
    return getWeekday(dateKey) === getWeekday(series.startDate);
  }
  if (type === 'weekdays') {
    const day = getWeekday(dateKey);
    return Array.isArray(weekdays) ? weekdays.includes(day) : false;
  }
  return false;
}

function scaleNutrition(meal: Meal, servings: number) {
  return {
    calories: Math.round(meal.calories * servings),
    protein: Math.round(meal.protein * servings),
    carbs: Math.round(meal.carbs * servings),
    fat: Math.round(meal.fat * servings),
  };
}

export function getResolvedMealsForDate(
  state: AppState,
  dateKey: string
): ResolvedDayMeal[] {
  const mealMap = new Map(state.meals.map((m) => [m.id, m]));
  const resolved: ResolvedDayMeal[] = [];

  if (state.autoWeeklyRotation !== false) {
    const { rotation, dayIndex } = getWeeklyRotationForDate(dateKey);
    const dayPlan = rotation.days[dayIndex];
    const excludedSet = new Set(state.excludedAutoKeys ?? []);

    for (const slot of ['breakfast', 'lunch'] as const) {
      const mealId = dayPlan[slot];
      const meal = mealMap.get(mealId);
      if (!meal) continue;
      const key = makeOccurrenceKey(dateKey, 'auto-weekly', slot, meal.id, 0);
      if (excludedSet.has(key)) continue;
      const eatenAt = state.eatenOccurrences[key];
      const nutr = scaleNutrition(meal, 1);
      resolved.push({
        key,
        source: 'series',
        seriesId: 'auto-weekly',
        mealId: meal.id,
        date: dateKey,
        name: meal.name,
        emoji: meal.emoji,
        ...nutr,
        slot,
        servings: 1,
        eaten: Boolean(eatenAt),
        eatenAt,
      });
    }
  }

  for (const s of state.series) {
    if (!seriesMatchesDate(s, dateKey)) continue;

    if (s.kind === 'meal' && s.mealId) {
      const meal = mealMap.get(s.mealId);
      if (!meal) continue;
      const slot = s.slot ?? meal.defaultSlot;
      const key = makeOccurrenceKey(dateKey, s.id, slot, meal.id, 0);
      const eatenAt = state.eatenOccurrences[key];
      const nutr = scaleNutrition(meal, s.servings);
      resolved.push({
        key,
        source: 'series',
        seriesId: s.id,
        mealId: meal.id,
        date: dateKey,
        name: meal.name,
        emoji: meal.emoji,
        ...nutr,
        slot,
        servings: s.servings,
        eaten: Boolean(eatenAt),
        eatenAt,
      });
    }
  }

  for (const entry of state.entries) {
    if (entry.date !== dateKey) continue;
    resolved.push({
      key: `entry::${entry.id}`,
      source: 'entry',
      entryId: entry.id,
      seriesId: entry.seriesId,
      mealId: entry.mealId,
      date: entry.date,
      name: entry.name,
      emoji: entry.emoji,
      calories: Math.round(entry.calories * entry.servings),
      protein: Math.round(entry.protein * entry.servings),
      carbs: Math.round(entry.carbs * entry.servings),
      fat: Math.round(entry.fat * entry.servings),
      slot: entry.slot,
      servings: entry.servings,
      eaten: entry.eaten,
      eatenAt: entry.eatenAt,
    });
  }

  const slotOrder: Record<MealSlot, number> = {
    breakfast: 0,
    lunch: 1,
  };
  resolved.sort((a, b) => slotOrder[a.slot] - slotOrder[b.slot]);
  return resolved;
}

export function getDayTotals(meals: ResolvedDayMeal[]) {
  return meals.reduce(
    (acc, m) => {
      acc.plannedCalories += m.calories;
      if (m.eaten) {
        acc.calories += m.calories;
        acc.protein += m.protein;
        acc.carbs += m.carbs;
        acc.fat += m.fat;
        acc.eatenCount += 1;
      }
      acc.totalCount += 1;
      return acc;
    },
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      plannedCalories: 0,
      eatenCount: 0,
      totalCount: 0,
    }
  );
}

export function getActiveDatesInState(state: AppState): string[] {
  const dates = new Set<string>();
  for (const e of state.entries) {
    if (e.eaten) dates.add(e.date);
  }
  for (const key of Object.keys(state.eatenOccurrences)) {
    const datePart = key.split('::')[0];
    if (datePart) dates.add(datePart);
  }
  return Array.from(dates).sort();
}

export function daysBetween(startKey: string, endKey: string): number {
  const a = parseDateKey(startKey).getTime();
  const b = parseDateKey(endKey).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}
