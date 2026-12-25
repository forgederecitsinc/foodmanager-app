import type { Achievement, AppState, DayTemplate, Meal } from '../types';
import { getTodayKey } from '../utils/date';

export const DEFAULT_MEALS: Meal[] = [];

export const DEFAULT_TEMPLATES: DayTemplate[] = [];

export const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-first-bite',
    title: 'First Bite',
    description: 'Log your very first meal as eaten',
    icon: '🍽️',
    xpReward: 50,
    isCustom: false,
    rule: { type: 'meals_eaten', target: 1 },
  },
  {
    id: 'ach-planner',
    title: 'Future Proof',
    description: 'Create your first repeating meal plan on the calendar',
    icon: '📅',
    xpReward: 50,
    isCustom: false,
    rule: { type: 'plans_created', target: 1 },
  },
  {
    id: 'ach-streak-3',
    title: 'Spark Ignited',
    description: 'Reach a 3-day meal logging streak',
    icon: '🔥',
    xpReward: 100,
    isCustom: false,
    rule: { type: 'streak_days', target: 3 },
  },
  {
    id: 'ach-streak-7',
    title: 'Week Warrior',
    description: 'Reach a 7-day meal logging streak',
    icon: '🏆',
    xpReward: 250,
    isCustom: false,
    rule: { type: 'streak_days', target: 7 },
  },
  {
    id: 'ach-protein-5',
    title: 'Protein Pro',
    description: 'Hit at least 90% of your daily protein target 5 times',
    icon: '💪',
    xpReward: 150,
    isCustom: false,
    rule: { type: 'protein_goal_days', target: 5 },
  },
  {
    id: 'ach-calorie-5',
    title: 'Calorie Sniper',
    description: 'Finish within ±15% of your calorie target on 5 days',
    icon: '🎯',
    xpReward: 150,
    isCustom: false,
    rule: { type: 'calorie_goal_days', target: 5 },
  },
  {
    id: 'ach-meals-50',
    title: 'Half-Century Chef',
    description: 'Eat 50 planned or logged meals',
    icon: '👨‍🍳',
    xpReward: 300,
    isCustom: false,
    rule: { type: 'meals_eaten', target: 50 },
  },
];

export const CURRENT_DATA_VERSION = 3;

const LEGACY_DEFAULT_MEAL_IDS = new Set([
  'meal-oatmeal',
  'meal-eggs-toast',
  'meal-chicken-rice',
  'meal-salmon-quinoa',
  'meal-greek-yogurt',
  'meal-protein-shake',
  'meal-berry-oats',
  'meal-savory-oats',
  'meal-tallow-chicken-potatoes',
  'meal-mushroom-chicken-skillet',
  'meal-butterflied-lamb',
  'meal-wings-potatoes',
  'meal-berry-milkshake',
  'meal-almonds-milk',
]);

const LEGACY_DEFAULT_TEMPLATE_IDS = new Set([
  'tpl-balanced',
  'tpl-pantry-balanced',
  'tpl-wings-skillet',
]);

export function migrateState(state: AppState): AppState {
  if ((state.version ?? 1) >= CURRENT_DATA_VERSION) {
    return state;
  }

  const customMeals = (state.meals ?? []).filter(
    (m) => !LEGACY_DEFAULT_MEAL_IDS.has(m.id)
  );
  const customTemplates = (state.templates ?? []).filter(
    (t) => !LEGACY_DEFAULT_TEMPLATE_IDS.has(t.id)
  );
  const migratedSeries = (state.series ?? []).filter(
    (s) => s.id !== 'series-starter'
  );

  const existingAchMap = new Map(
    (state.achievements ?? []).map((a) => [a.id, a])
  );
  const defaultAchIds = new Set(DEFAULT_ACHIEVEMENTS.map((a) => a.id));
  const mergedDefaultAchs = DEFAULT_ACHIEVEMENTS.map((a) => {
    const prev = existingAchMap.get(a.id);
    return prev?.unlockedAt ? { ...a, unlockedAt: prev.unlockedAt } : a;
  });
  const customAchs = (state.achievements ?? []).filter(
    (a) => !defaultAchIds.has(a.id)
  );

  return {
    ...state,
    version: CURRENT_DATA_VERSION,
    updatedAt: new Date().toISOString(),
    meals: customMeals,
    templates: customTemplates,
    series: migratedSeries,
    achievements: [...mergedDefaultAchs, ...customAchs],
  };
}

export function createInitialState(): AppState {
  void getTodayKey();
  return {
    version: CURRENT_DATA_VERSION,
    updatedAt: new Date().toISOString(),
    goals: {
      calories: 2000,
      protein: 150,
      carbs: 200,
      fat: 65,
    },
    meals: DEFAULT_MEALS,
    templates: DEFAULT_TEMPLATES,
    series: [],
    entries: [],
    eatenOccurrences: {},
    achievements: DEFAULT_ACHIEVEMENTS,
    theme: 'system',
  };
}
