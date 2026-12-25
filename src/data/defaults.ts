import type { Achievement, AppState, DayTemplate, Meal } from '../types';
import { addDays, getTodayKey } from '../utils/date';

export const DEFAULT_MEALS: Meal[] = [
  {
    id: 'meal-berry-oats',
    name: 'Berry Almond Protein Oats',
    emoji: '🥣',
    calories: 447,
    protein: 20,
    carbs: 58,
    fat: 15,
    defaultSlot: 'breakfast',
    notes: '60g oats, 250ml 2% milk, 100g frozen strawberries & blueberries, 15g almonds',
  },
  {
    id: 'meal-savory-oats',
    name: 'Savory Mushroom & Tomato Oats',
    emoji: '🍲',
    calories: 312,
    protein: 10,
    carbs: 41,
    fat: 12,
    defaultSlot: 'breakfast',
    notes: '50g oats, 120g mushrooms, 100g tomatoes, 40g onions, 8g olive oil, salt & pepper',
  },
  {
    id: 'meal-tallow-chicken-potatoes',
    name: 'Tallow Chicken Thighs & Roasted Potatoes',
    emoji: '🍗',
    calories: 498,
    protein: 42,
    carbs: 42,
    fat: 18,
    defaultSlot: 'lunch',
    notes: '200g skinless boneless chicken thighs, 220g potatoes, 60g onions, 10g beef tallow, salt & pepper',
  },
  {
    id: 'meal-mushroom-chicken-skillet',
    name: 'Mushroom Tomato Chicken Skillet',
    emoji: '🍄',
    calories: 386,
    protein: 42,
    carbs: 14,
    fat: 18,
    defaultSlot: 'lunch',
    notes: '200g skinless boneless chicken thighs, 150g mushrooms, 100g tomatoes, 60g onions, 10g olive oil, salt & pepper',
  },
  {
    id: 'meal-butterflied-lamb',
    name: 'Butterflied Lamb & Mushroom Roast',
    emoji: '🥩',
    calories: 464,
    protein: 40,
    carbs: 13,
    fat: 28,
    defaultSlot: 'dinner',
    notes: '200g butterflied lamb, 120g mushrooms, 120g tomatoes, 60g onions, 10g olive oil, salt & pepper',
  },
  {
    id: 'meal-wings-potatoes',
    name: 'Crispy Tallow Wings & Potatoes',
    emoji: '🍗',
    calories: 552,
    protein: 40,
    carbs: 35,
    fat: 28,
    defaultSlot: 'dinner',
    notes: '220g chicken wings, 200g potatoes, 10g beef tallow, salt & pepper',
  },
  {
    id: 'meal-berry-milkshake',
    name: '3% Milk Berry & Almond Shake',
    emoji: '🥤',
    calories: 313,
    protein: 14,
    carbs: 26,
    fat: 17,
    defaultSlot: 'snack',
    notes: '300ml 3% milk, 120g frozen strawberries & blueberries, 15g almonds',
  },
  {
    id: 'meal-almonds-milk',
    name: 'Almonds & 2% Milk',
    emoji: '🌰',
    calories: 287,
    protein: 13,
    carbs: 16,
    fat: 19,
    defaultSlot: 'snack',
    notes: '30g almonds, 200ml 2% milk',
  },
];

export const DEFAULT_TEMPLATES: DayTemplate[] = [
  {
    id: 'tpl-pantry-balanced',
    name: 'Home Pantry High-Protein Day',
    emoji: '⚡',
    items: [
      { mealId: 'meal-berry-oats', slot: 'breakfast', servings: 1 },
      { mealId: 'meal-tallow-chicken-potatoes', slot: 'lunch', servings: 1 },
      { mealId: 'meal-butterflied-lamb', slot: 'dinner', servings: 1 },
      { mealId: 'meal-berry-milkshake', slot: 'snack', servings: 1 },
    ],
  },
  {
    id: 'tpl-wings-skillet',
    name: 'Wings & Skillet Comfort Day',
    emoji: '🔥',
    items: [
      { mealId: 'meal-berry-oats', slot: 'breakfast', servings: 1 },
      { mealId: 'meal-mushroom-chicken-skillet', slot: 'lunch', servings: 1 },
      { mealId: 'meal-wings-potatoes', slot: 'dinner', servings: 1 },
      { mealId: 'meal-almonds-milk', slot: 'snack', servings: 1 },
    ],
  },
];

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

export const CURRENT_DATA_VERSION = 2;

const LEGACY_V1_MEAL_IDS = new Set([
  'meal-oatmeal',
  'meal-eggs-toast',
  'meal-chicken-rice',
  'meal-salmon-quinoa',
  'meal-greek-yogurt',
  'meal-protein-shake',
]);

const LEGACY_V1_TEMPLATE_IDS = new Set(['tpl-balanced']);

export function migrateState(state: AppState): AppState {
  if ((state.version ?? 1) >= CURRENT_DATA_VERSION) {
    return state;
  }

  const defaultMealIds = new Set(DEFAULT_MEALS.map((m) => m.id));
  const customMeals = (state.meals ?? []).filter(
    (m) => !LEGACY_V1_MEAL_IDS.has(m.id) && !defaultMealIds.has(m.id)
  );

  const defaultTemplateIds = new Set(DEFAULT_TEMPLATES.map((t) => t.id));
  const customTemplates = (state.templates ?? []).filter(
    (t) => !LEGACY_V1_TEMPLATE_IDS.has(t.id) && !defaultTemplateIds.has(t.id)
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

  const migratedSeries = (state.series ?? []).map((s) =>
    s.id === 'series-starter' && s.templateId === 'tpl-balanced'
      ? { ...s, templateId: 'tpl-pantry-balanced' }
      : s
  );

  return {
    ...state,
    version: CURRENT_DATA_VERSION,
    updatedAt: new Date().toISOString(),
    meals: [...DEFAULT_MEALS, ...customMeals],
    templates: [...DEFAULT_TEMPLATES, ...customTemplates],
    achievements: [...mergedDefaultAchs, ...customAchs],
    series: migratedSeries,
  };
}

export function createInitialState(): AppState {
  const today = getTodayKey();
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
    series: [
      {
        id: 'series-starter',
        kind: 'template',
        templateId: 'tpl-pantry-balanced',
        servings: 1,
        startDate: today,
        recurrence: {
          type: 'daily',
          untilDate: addDays(today, 6),
        },
        excludedDates: [],
      },
    ],
    entries: [],
    eatenOccurrences: {},
    achievements: DEFAULT_ACHIEVEMENTS,
    theme: 'system',
  };
}
