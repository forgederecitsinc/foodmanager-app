import { describe, expect, it } from 'vitest';
import {
  CURRENT_DATA_VERSION,
  createInitialState,
  migrateState,
} from '../../data/defaults';
import { addDays, getTodayKey } from '../date';
import {
  computeGamificationStats,
  evaluateAchievements,
  getLevelInfo,
} from '../gamification';
import {
  calculateCaloriesFromMacros,
  scaleNutritionByGrams,
} from '../foodSearch';
import {
  getDayTotals,
  getResolvedMealsForDate,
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
    const today = getTodayKey();
    const meals = getResolvedMealsForDate(state, today);
    expect(meals.length).toBe(4);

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
        slot: 'dinner',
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

  it('automatically migrates v1 state to latest pantry meals while keeping custom meals', () => {
    const v1State = {
      ...createInitialState(),
      version: 1,
      meals: [
        {
          id: 'meal-oatmeal',
          name: 'Old Oatmeal',
          emoji: '🥣',
          calories: 400,
          protein: 30,
          carbs: 50,
          fat: 8,
          defaultSlot: 'breakfast' as const,
        },
        {
          id: 'custom-1',
          name: 'My Custom Shake',
          emoji: '🥤',
          calories: 300,
          protein: 30,
          carbs: 20,
          fat: 10,
          defaultSlot: 'snack' as const,
        },
      ],
      series: [
        {
          id: 'series-starter',
          kind: 'template' as const,
          templateId: 'tpl-balanced',
          servings: 1,
          startDate: '2026-12-25',
          recurrence: { type: 'daily' as const, untilDate: '2026-12-31' },
          excludedDates: [],
        },
      ],
    };

    const migrated = migrateState(v1State);
    expect(migrated.version).toBe(CURRENT_DATA_VERSION);
    expect(migrated.meals.some((m) => m.id === 'meal-oatmeal')).toBe(false);
    expect(migrated.meals.some((m) => m.id === 'meal-berry-oats')).toBe(true);
    expect(migrated.meals.some((m) => m.id === 'custom-1')).toBe(true);
    expect(migrated.series[0].templateId).toBe('tpl-pantry-balanced');
  });
});
