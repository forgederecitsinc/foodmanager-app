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
    id: 'meal-omelette-rava',
    name: 'Mushroom Tomato Omelette & Rava',
    emoji: '🍳',
    calories: 469,
    protein: 25,
    carbs: 36,
    fat: 25,
    defaultSlot: 'breakfast',
    notes: '3 eggs, 100g mushrooms, 80g tomatoes, 40g onions, 40g rava, 10g olive oil, salt & pepper',
  },
  {
    id: 'meal-rava-berry-porridge',
    name: 'Warm 3% Milk Rava Berry Porridge',
    emoji: '🍯',
    calories: 402,
    protein: 15,
    carbs: 54,
    fat: 14,
    defaultSlot: 'breakfast',
    notes: '50g rava, 250ml 3% milk, 80g frozen strawberries & blueberries, 10g almonds',
  },
  {
    id: 'meal-lemon-chicken-quinoa',
    name: 'Lemon Rosemary Chicken & Quinoa',
    emoji: '🍗',
    calories: 511,
    protein: 46,
    carbs: 39,
    fat: 19,
    defaultSlot: 'lunch',
    notes: '200g skinless boneless chicken thighs, 160g cooked quinoa, 100g tomatoes, 50g onions, lemon, dried rosemary, 10g olive oil, salt & pepper',
  },
  {
    id: 'meal-tallow-chicken-barley',
    name: 'Tallow Chicken & Mushroom Barley',
    emoji: '🍄',
    calories: 518,
    protein: 45,
    carbs: 44,
    fat: 18,
    defaultSlot: 'lunch',
    notes: '200g skinless boneless chicken thighs, 160g cooked barley, 120g mushrooms, 50g onions, 10g beef tallow, dried rosemary, salt & pepper',
  },
  {
    id: 'meal-chicken-brown-rice',
    name: 'Skillet Chicken Thighs & Brown Rice',
    emoji: '🍚',
    calories: 502,
    protein: 44,
    carbs: 41,
    fat: 18,
    defaultSlot: 'lunch',
    notes: '200g skinless boneless chicken thighs, 160g cooked brown rice, 100g tomatoes, 100g mushrooms, 10g olive oil, salt & pepper',
  },
  {
    id: 'meal-rosemary-lamb-potatoes',
    name: 'Rosemary Lamb & Tallow Potatoes',
    emoji: '🥩',
    calories: 570,
    protein: 40,
    carbs: 35,
    fat: 30,
    defaultSlot: 'lunch',
    notes: '200g butterflied lamb, 200g potatoes, 10g beef tallow, lemon, dried rosemary, salt & pepper',
  },
  {
    id: 'meal-wings-quinoa',
    name: 'Lemon Rosemary Wings & Quinoa',
    emoji: '🍗',
    calories: 554,
    protein: 44,
    carbs: 36,
    fat: 26,
    defaultSlot: 'lunch',
    notes: '220g chicken wings, 150g cooked quinoa, 100g tomatoes, 100g mushrooms, lemon, dried rosemary, 8g olive oil, salt & pepper',
  },
  {
    id: 'meal-orange-choc-almonds',
    name: 'Orange, Choc Almonds & 2% Milk',
    emoji: '🍊',
    calories: 301,
    protein: 10,
    carbs: 36,
    fat: 13,
    defaultSlot: 'snack',
    notes: '1 orange, 25g chocolate covered almonds, 200ml 2% milk',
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
];

export const DEFAULT_TEMPLATES: DayTemplate[] = [
  {
    id: 'tpl-pantry-quinoa-lamb',
    name: 'High-Protein Quinoa & Lamb Day',
    emoji: '⚡',
    items: [
      { mealId: 'meal-omelette-rava', slot: 'breakfast', servings: 1 },
      { mealId: 'meal-lemon-chicken-quinoa', slot: 'lunch', servings: 1 },
      { mealId: 'meal-rosemary-lamb-potatoes', slot: 'lunch', servings: 1 },
      { mealId: 'meal-berry-milkshake', slot: 'snack', servings: 1 },
    ],
  },
  {
    id: 'tpl-barley-wings',
    name: 'Barley, Wings & Berry Oats Day',
    emoji: '🔥',
    items: [
      { mealId: 'meal-berry-oats', slot: 'breakfast', servings: 1 },
      { mealId: 'meal-tallow-chicken-barley', slot: 'lunch', servings: 1 },
      { mealId: 'meal-wings-quinoa', slot: 'lunch', servings: 1 },
      { mealId: 'meal-orange-choc-almonds', slot: 'snack', servings: 1 },
    ],
  },
  {
    id: 'tpl-rice-rava',
    name: 'Brown Rice & Rava Comfort Day',
    emoji: '🌾',
    items: [
      { mealId: 'meal-rava-berry-porridge', slot: 'breakfast', servings: 1 },
      { mealId: 'meal-chicken-brown-rice', slot: 'lunch', servings: 1 },
      { mealId: 'meal-rosemary-lamb-potatoes', slot: 'lunch', servings: 1 },
      { mealId: 'meal-orange-choc-almonds', slot: 'snack', servings: 1 },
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

export const CURRENT_DATA_VERSION = 5;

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

  const defaultMealIds = new Set(DEFAULT_MEALS.map((m) => m.id));
  const normalizeSlot = (slot?: string): Meal['defaultSlot'] =>
    slot === 'breakfast' || slot === 'lunch' || slot === 'snack'
      ? slot
      : 'lunch';

  const customMeals = (state.meals ?? [])
    .filter((m) => !LEGACY_DEFAULT_MEAL_IDS.has(m.id) && !defaultMealIds.has(m.id))
    .map((m) => ({ ...m, defaultSlot: normalizeSlot(m.defaultSlot) }));

  const defaultTemplateIds = new Set(DEFAULT_TEMPLATES.map((t) => t.id));
  const customTemplates = (state.templates ?? [])
    .filter(
      (t) =>
        !LEGACY_DEFAULT_TEMPLATE_IDS.has(t.id) && !defaultTemplateIds.has(t.id)
    )
    .map((t) => ({
      ...t,
      items: t.items.map((it) => ({ ...it, slot: normalizeSlot(it.slot) })),
    }));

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

  const today = getTodayKey();
  const hasStarterSeries = (state.series ?? []).some(
    (s) => s.id === 'series-starter'
  );
  const migratedSeries = hasStarterSeries
    ? (state.series ?? []).map((s) =>
        s.id === 'series-starter'
          ? { ...s, templateId: 'tpl-pantry-quinoa-lamb' }
          : s
      )
    : [
        ...(state.series ?? []),
        {
          id: 'series-starter',
          kind: 'template' as const,
          templateId: 'tpl-pantry-quinoa-lamb',
          servings: 1,
          startDate: today,
          recurrence: {
            type: 'daily' as const,
            untilDate: addDays(today, 6),
          },
          excludedDates: [],
        },
      ];

  return {
    ...state,
    version: CURRENT_DATA_VERSION,
    updatedAt: new Date().toISOString(),
    meals: [...DEFAULT_MEALS, ...customMeals],
    templates: [...DEFAULT_TEMPLATES, ...customTemplates],
    series: migratedSeries.map((s) => ({
      ...s,
      slot: s.slot ? normalizeSlot(s.slot) : undefined,
    })),
    entries: (state.entries ?? []).map((e) => ({
      ...e,
      slot: normalizeSlot(e.slot),
    })),
    achievements: [...mergedDefaultAchs, ...customAchs],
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
        templateId: 'tpl-pantry-quinoa-lamb',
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
