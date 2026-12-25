import type { Achievement, AppState, DayTemplate, Meal } from '../types';
import { addDays, getTodayKey } from '../utils/date';

export const DEFAULT_MEALS: Meal[] = [
  {
    id: 'meal-oatmeal',
    name: 'Berry Protein Oatmeal',
    emoji: '🥣',
    calories: 420,
    protein: 32,
    carbs: 54,
    fat: 9,
    defaultSlot: 'breakfast',
    notes: 'Rolled oats, whey scoop, blueberries, chia seeds',
  },
  {
    id: 'meal-eggs-toast',
    name: 'Avocado Toast & Eggs',
    emoji: '🥑',
    calories: 450,
    protein: 24,
    carbs: 36,
    fat: 23,
    defaultSlot: 'breakfast',
    notes: '2 eggs, 1/2 avocado, 2 slices sourdough',
  },
  {
    id: 'meal-chicken-rice',
    name: 'Grilled Chicken & Jasmine Rice',
    emoji: '🍗',
    calories: 610,
    protein: 52,
    carbs: 64,
    fat: 14,
    defaultSlot: 'lunch',
    notes: '180g chicken breast, 1 cup cooked rice, steamed broccoli',
  },
  {
    id: 'meal-salmon-quinoa',
    name: 'Salmon & Quinoa Bowl',
    emoji: '🐟',
    calories: 640,
    protein: 44,
    carbs: 48,
    fat: 28,
    defaultSlot: 'dinner',
    notes: '170g baked salmon, quinoa, greens, lemon vinaigrette',
  },
  {
    id: 'meal-greek-yogurt',
    name: 'Greek Yogurt & Almonds',
    emoji: '🍨',
    calories: 240,
    protein: 22,
    carbs: 14,
    fat: 10,
    defaultSlot: 'snack',
    notes: '200g 0% Greek yogurt, 15g almonds, honey drizzle',
  },
  {
    id: 'meal-protein-shake',
    name: 'Banana Whey Shake',
    emoji: '🥤',
    calories: 260,
    protein: 30,
    carbs: 28,
    fat: 3,
    defaultSlot: 'snack',
  },
];

export const DEFAULT_TEMPLATES: DayTemplate[] = [
  {
    id: 'tpl-balanced',
    name: 'Balanced Cut Day',
    emoji: '⚡',
    items: [
      { mealId: 'meal-oatmeal', slot: 'breakfast', servings: 1 },
      { mealId: 'meal-chicken-rice', slot: 'lunch', servings: 1 },
      { mealId: 'meal-salmon-quinoa', slot: 'dinner', servings: 1 },
      { mealId: 'meal-greek-yogurt', slot: 'snack', servings: 1 },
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

export function createInitialState(): AppState {
  const today = getTodayKey();
  return {
    version: 1,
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
        templateId: 'tpl-balanced',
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
