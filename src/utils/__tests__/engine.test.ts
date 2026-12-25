import { describe, expect, it } from 'vitest';
import {
  CURRENT_DATA_VERSION,
  DEFAULT_MEALS,
  createInitialState,
  migrateState,
} from '../../data/defaults';
import { addDays, getMonthGridDays, getTodayKey } from '../date';
import {
  computeGamificationStats,
  evaluateAchievements,
  getLevelInfo,
} from '../gamification';
import {
  calculateCaloriesFromMacros,
  scaleNutritionByGrams,
} from '../foodSearch';
import { buildGroceryList } from '../grocery';
import {
  getDayTotals,
  getResolvedMealsForDate,
  getWeeklyRotationForDate,
  makeOccurrenceKey,
  seriesMatchesDate,
} from '../recurrence';

describe('Recurrence & Meal Resolution', () => {
  it('matches daily series until end date and respects excludedDates', () => {
    const start = '2026-12-01';
    const until = '2026-12-05';
    const series = {
      id: 's1',
      kind: 'meal' as const,
      mealId: 'meal-oatmeal',
      servings: 1,
      startDate: start,
      recurrence: { type: 'daily' as const, untilDate: until },
      excludedDates: ['2026-12-03'],
    };

    expect(seriesMatchesDate(series, '2026-11-30')).toBe(false);
    expect(seriesMatchesDate(series, '2026-12-01')).toBe(true);
    expect(seriesMatchesDate(series, '2026-12-03')).toBe(false);
    expect(seriesMatchesDate(series, '2026-12-05')).toBe(true);
    expect(seriesMatchesDate(series, '2026-12-06')).toBe(false);
  });

  it('matches custom weekdays only on selected days', () => {
    // 2026-12-25 is a Friday (day 5)
    const series = {
      id: 's2',
      kind: 'meal' as const,
      mealId: 'meal-oatmeal',
      servings: 1,
      startDate: '2026-12-21',
      recurrence: {
        type: 'weekdays' as const,
        weekdays: [1, 3, 5], // Mon, Wed, Fri
        untilDate: '2026-12-31',
      },
      excludedDates: [],
    };

    expect(seriesMatchesDate(series, '2026-12-25')).toBe(true); // Fri
    expect(seriesMatchesDate(series, '2026-12-26')).toBe(false); // Sat
  });

  it('computes eaten totals and unlocks First Bite achievement', () => {
    const state = createInitialState();
    state.autoWeeklyRotation = false;
    const today = getTodayKey();
    state.meals.push({
      id: 'm-test',
      name: 'Test Bowl',
      emoji: '🥗',
      calories: 500,
      protein: 40,
      carbs: 50,
      fat: 15,
      defaultSlot: 'lunch',
    });
    state.series.push({
      id: 's-test',
      kind: 'meal',
      mealId: 'm-test',
      servings: 1,
      startDate: today,
      recurrence: { type: 'daily', untilDate: addDays(today, 3) },
      excludedDates: [],
    });

    const meals = getResolvedMealsForDate(state, today);
    expect(meals.length).toBe(1);

    // Mark first meal eaten
    const first = meals[0];
    const occKey = makeOccurrenceKey(
      today,
      first.seriesId!,
      first.slot,
      first.mealId!,
      0
    );
    state.eatenOccurrences[occKey] = new Date().toISOString();

    const updatedMeals = getResolvedMealsForDate(state, today);
    const totals = getDayTotals(updatedMeals);
    expect(totals.eatenCount).toBe(1);
    expect(totals.calories).toBe(first.calories);

    const { newlyUnlocked } = evaluateAchievements(state);
    expect(newlyUnlocked.some((a) => a.id === 'ach-first-bite')).toBe(true);

    const stats = computeGamificationStats({
      ...state,
      achievements: evaluateAchievements(state).achievements,
    });
    expect(stats.totalMealsEaten).toBe(1);
    expect(stats.currentStreak).toBe(1);
    expect(stats.totalXp).toBeGreaterThanOrEqual(65); // 15 meal + 50 achievement
    expect(getLevelInfo(stats.totalXp).level).toBe(2);
  });

  it('calculates multi-day streaks properly', () => {
    const state = createInitialState();
    const today = getTodayKey();
    const yesterday = addDays(today, -1);

    state.entries.push(
      {
        id: 'e1',
        date: yesterday,
        name: 'Meal 1',
        emoji: '🥗',
        calories: 500,
        protein: 30,
        carbs: 40,
        fat: 15,
        slot: 'lunch',
        servings: 1,
        eaten: true,
      },
      {
        id: 'e2',
        date: today,
        name: 'Meal 2',
        emoji: '🍗',
        calories: 600,
        protein: 50,
        carbs: 50,
        fat: 15,
        slot: 'lunch',
        servings: 1,
        eaten: true,
      }
    );

    const stats = computeGamificationStats(state);
    expect(stats.currentStreak).toBe(2);
    expect(stats.longestStreak).toBe(2);
  });

  it('auto-calculates calories from macros and scales per 100g', () => {
    expect(calculateCaloriesFromMacros(30, 40, 10)).toBe(370);
    const scaled = scaleNutritionByGrams(
      { calories: 165, protein: 31, carbs: 0, fat: 3.6 },
      150
    );
    expect(scaled).toEqual({
      calories: 248,
      protein: 47,
      carbs: 0,
      fat: 5,
    });
  });

  it('automatically migrates older state to latest pantry meals while keeping custom meals', () => {
    const v3State = {
      ...createInitialState(),
      version: 3,
      meals: [
        {
          id: 'custom-1',
          name: 'My Custom Shake',
          emoji: '🥤',
          calories: 300,
          protein: 30,
          carbs: 20,
          fat: 10,
          defaultSlot: 'breakfast' as const,
        },
      ],
      series: [],
    };

    const migrated = migrateState(v3State);
    expect(migrated.version).toBe(CURRENT_DATA_VERSION);
    expect(migrated.meals.some((m) => m.id === 'meal-omelette-rava')).toBe(
      true
    );
    expect(migrated.meals.some((m) => m.id === 'custom-1')).toBe(true);
    expect(migrated.series.length).toBe(0);
  });

  it('builds aggregated grocery list from scheduled calendar meals', () => {
    const state = createInitialState();
    state.autoWeeklyRotation = false;
    const today = getTodayKey();
    state.series.push({
      id: 's-oats',
      kind: 'meal',
      mealId: 'meal-berry-oats',
      servings: 1,
      startDate: today,
      recurrence: { type: 'daily', untilDate: addDays(today, 2) },
      excludedDates: [],
    });

    const list = buildGroceryList(state, today, 7);
    const oats = list.find((i) => i.name === 'oats');
    expect(oats).toBeDefined();
    expect(oats?.amount).toBe(180); // 60g * 3 days
    expect(oats?.unit).toBe('g');
    expect(oats?.occurrences).toBe(3);
  });

  it('tracks daily water goals for bonus XP and unlocks Hydration Hero', () => {
    const state = createInitialState();
    const today = getTodayKey();
    state.waterByDate = {
      [today]: 8,
      [addDays(today, -1)]: 8,
      [addDays(today, -2)]: 9,
      [addDays(today, -3)]: 8,
      [addDays(today, -4)]: 8,
    };

    const { newlyUnlocked } = evaluateAchievements(state);
    expect(newlyUnlocked.some((a) => a.id === 'ach-water-5')).toBe(true);

    const stats = computeGamificationStats({
      ...state,
      achievements: evaluateAchievements(state).achievements,
    });
    expect(stats.waterGoalDays).toBe(5);
    expect(stats.totalXp).toBe(5 * 15 + 150); // 5 days * 15 XP + 150 achievement
  });

  it('starts calendar on Monday and rotates to a new meal plan every Monday', () => {
    const grid = getMonthGridDays(2026, 11); // December 2026
    // First cell must be a Monday (getDay() === 1)
    const [y, m, d] = grid[0].split('-').map(Number);
    expect(new Date(y, m - 1, d).getDay()).toBe(1);

    // 2026-12-27 is Sunday; 2026-12-28 is Monday
    const sundayPlan = getWeeklyRotationForDate('2026-12-27');
    const mondayPlan = getWeeklyRotationForDate('2026-12-28');
    expect(sundayPlan.dayIndex).toBe(6); // Sunday
    expect(mondayPlan.dayIndex).toBe(0); // Monday
    expect(mondayPlan.weekIndex).not.toBe(sundayPlan.weekIndex);

    const state = createInitialState();
    const monMeals = getResolvedMealsForDate(state, '2026-12-28');
    expect(monMeals.length).toBe(2); // 1 breakfast + 1 lunch

    for (const meal of DEFAULT_MEALS) {
      expect(Boolean(meal.notes?.length)).toBe(true);
      expect(Boolean(meal.instructions?.length)).toBe(true);
    }
  });
});
