import type { Achievement, AppState, Meal } from '../types';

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
    instructions: [
      'Combine 60g oats and 250ml 2% milk in a small saucepan over medium heat.',
      'Simmer for 4–5 minutes, stirring occasionally until creamy.',
      'Stir in 100g frozen strawberries & blueberries during the last minute until warm and juicy.',
      'Transfer to a bowl and top with 15g chopped almonds.',
    ],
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
    instructions: [
      'Heat 5g olive oil in a pan; sauté diced onions and sliced mushrooms with salt & pepper for 4 minutes.',
      'Add chopped tomatoes and cook 2 minutes until softened, then set veggies aside.',
      'Whisk 3 eggs with salt & pepper, pour into the pan with 5g olive oil, fold in the veggies, and cook until set.',
      'Meanwhile, dry-toast 40g rava for 2 minutes, add 100ml hot water + pinch of salt, and steam covered 2 minutes to serve alongside.',
    ],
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
    instructions: [
      'Dry-roast 50g rava in a saucepan over low-medium heat for 2–3 minutes until fragrant.',
      'Slowly whisk in 250ml warm 3% milk to avoid lumps.',
      'Simmer for 3–4 minutes until thick and smooth.',
      'Top with 80g frozen strawberries & blueberries and 10g sliced almonds.',
    ],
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
    notes: '200g skinless boneless chicken thighs, 160g cooked quinoa, 100g tomatoes, 50g onions, 1 lemon, dried rosemary, 10g olive oil, salt & pepper',
    instructions: [
      'Season 200g skinless boneless chicken thighs with salt, pepper, dried rosemary, and half the lemon juice.',
      'Heat 10g olive oil in a skillet over medium-high heat and sear chicken 5–6 minutes per side until golden and cooked through.',
      'Sauté sliced onions and diced tomatoes in the same pan for 3 minutes.',
      'Serve over 160g warm cooked quinoa and finish with the remaining fresh lemon juice.',
    ],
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
    instructions: [
      'Melt 10g beef tallow in a hot skillet and sear seasoned chicken thighs 5–6 minutes per side; rest 3 minutes.',
      'In the same pan, sauté 50g diced onions and 120g sliced mushrooms with dried rosemary, salt & pepper for 5 minutes.',
      'Fold 160g cooked barley into the mushroom pan to soak up the juices.',
      'Slice the chicken over the warm mushroom barley.',
    ],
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
    instructions: [
      'Cut 200g chicken thighs into bite-sized pieces and season with salt & pepper.',
      'Heat 10g olive oil in a skillet and cook chicken for 6–7 minutes until browned.',
      'Add 100g sliced mushrooms and 100g chopped tomatoes; cook 4 minutes until tomatoes release their sauce.',
      'Serve hot over 160g cooked brown rice.',
    ],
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
    notes: '200g butterflied lamb, 200g potatoes, 10g beef tallow, 1 lemon, dried rosemary, salt & pepper',
    instructions: [
      'Cube 200g potatoes, toss with 10g melted beef tallow, salt, pepper, and dried rosemary; roast or air-fry at 200°C (400°F) for 20–25 minutes until crispy.',
      'Season 200g butterflied lamb with salt, pepper, dried rosemary, and lemon zest.',
      'Sear lamb in a hot skillet for 3–4 minutes per side for medium-rare, then rest 5 minutes.',
      'Slice lamb, squeeze fresh lemon over top, and serve with crispy tallow potatoes.',
    ],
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
    notes: '220g chicken wings, 150g cooked quinoa, 100g tomatoes, 100g mushrooms, 1 lemon, dried rosemary, 8g olive oil, salt & pepper',
    instructions: [
      'Toss 220g chicken wings with 4g olive oil, salt, pepper, and dried rosemary; bake or air-fry at 200°C (400°F) for 22–25 minutes until crispy.',
      'Sauté 100g mushrooms and 100g tomatoes in 4g olive oil with salt & pepper for 4 minutes.',
      'Toss warm veggies with 150g cooked quinoa and a squeeze of lemon.',
      'Plate the crispy wings alongside the lemon-veggie quinoa.',
    ],
  },
  {
    id: 'meal-orange-choc-almonds',
    name: 'Orange, Choc Almonds & 2% Milk',
    emoji: '🍊',
    calories: 301,
    protein: 10,
    carbs: 36,
    fat: 13,
    defaultSlot: 'breakfast',
    notes: '1 orange, 25g chocolate covered almonds, 200ml 2% milk',
    instructions: [
      'Peel and segment 1 fresh orange.',
      'Portion 25g chocolate covered almonds into a small bowl.',
      'Pour 200ml cold 2% milk and enjoy together.',
    ],
  },
  {
    id: 'meal-berry-milkshake',
    name: '3% Milk Berry & Almond Shake',
    emoji: '🥤',
    calories: 313,
    protein: 14,
    carbs: 26,
    fat: 17,
    defaultSlot: 'breakfast',
    notes: '300ml 3% milk, 120g frozen strawberries & blueberries, 15g almonds',
    instructions: [
      'Add 300ml cold 3% milk, 120g frozen strawberries & blueberries, and 15g almonds to a blender.',
      'Blend on high for 30–45 seconds until smooth and frothy.',
      'Pour into a tall glass and serve immediately.',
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
  {
    id: 'ach-water-5',
    title: 'Hydration Hero',
    description: 'Hit your daily water goal on 5 days',
    icon: '💧',
    xpReward: 150,
    isCustom: false,
    rule: { type: 'water_goal_days', target: 5 },
  },
];

export interface WeeklyPlanDay {
  breakfast: string;
  lunch: string;
}

export interface WeeklyRotation {
  name: string;
  /** Index 0 = Monday .. 6 = Sunday */
  days: [
    WeeklyPlanDay,
    WeeklyPlanDay,
    WeeklyPlanDay,
    WeeklyPlanDay,
    WeeklyPlanDay,
    WeeklyPlanDay,
    WeeklyPlanDay,
  ];
}

export const WEEKLY_ROTATIONS: WeeklyRotation[] = [
  {
    name: 'Week 1 · Quinoa & Lamb',
    days: [
      { breakfast: 'meal-berry-oats', lunch: 'meal-lemon-chicken-quinoa' },
      { breakfast: 'meal-omelette-rava', lunch: 'meal-rosemary-lamb-potatoes' },
      { breakfast: 'meal-rava-berry-porridge', lunch: 'meal-tallow-chicken-barley' },
      { breakfast: 'meal-berry-oats', lunch: 'meal-wings-quinoa' },
      { breakfast: 'meal-omelette-rava', lunch: 'meal-chicken-brown-rice' },
      { breakfast: 'meal-berry-milkshake', lunch: 'meal-rosemary-lamb-potatoes' },
      { breakfast: 'meal-orange-choc-almonds', lunch: 'meal-lemon-chicken-quinoa' },
    ],
  },
  {
    name: 'Week 2 · Barley & Wings',
    days: [
      { breakfast: 'meal-omelette-rava', lunch: 'meal-tallow-chicken-barley' },
      { breakfast: 'meal-berry-oats', lunch: 'meal-wings-quinoa' },
      { breakfast: 'meal-orange-choc-almonds', lunch: 'meal-rosemary-lamb-potatoes' },
      { breakfast: 'meal-rava-berry-porridge', lunch: 'meal-lemon-chicken-quinoa' },
      { breakfast: 'meal-berry-oats', lunch: 'meal-chicken-brown-rice' },
      { breakfast: 'meal-omelette-rava', lunch: 'meal-wings-quinoa' },
      { breakfast: 'meal-berry-milkshake', lunch: 'meal-tallow-chicken-barley' },
    ],
  },
  {
    name: 'Week 3 · Brown Rice & Rava',
    days: [
      { breakfast: 'meal-rava-berry-porridge', lunch: 'meal-chicken-brown-rice' },
      { breakfast: 'meal-omelette-rava', lunch: 'meal-lemon-chicken-quinoa' },
      { breakfast: 'meal-berry-oats', lunch: 'meal-rosemary-lamb-potatoes' },
      { breakfast: 'meal-berry-milkshake', lunch: 'meal-tallow-chicken-barley' },
      { breakfast: 'meal-rava-berry-porridge', lunch: 'meal-wings-quinoa' },
      { breakfast: 'meal-orange-choc-almonds', lunch: 'meal-chicken-brown-rice' },
      { breakfast: 'meal-berry-oats', lunch: 'meal-rosemary-lamb-potatoes' },
    ],
  },
  {
    name: "Week 4 · Chef's Mix",
    days: [
      { breakfast: 'meal-berry-oats', lunch: 'meal-rosemary-lamb-potatoes' },
      { breakfast: 'meal-rava-berry-porridge', lunch: 'meal-wings-quinoa' },
      { breakfast: 'meal-omelette-rava', lunch: 'meal-chicken-brown-rice' },
      { breakfast: 'meal-orange-choc-almonds', lunch: 'meal-lemon-chicken-quinoa' },
      { breakfast: 'meal-berry-milkshake', lunch: 'meal-tallow-chicken-barley' },
      { breakfast: 'meal-berry-oats', lunch: 'meal-lemon-chicken-quinoa' },
      { breakfast: 'meal-omelette-rava', lunch: 'meal-wings-quinoa' },
    ],
  },
];

export const CURRENT_DATA_VERSION = 10;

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

export function migrateState(state: AppState): AppState {
  if ((state.version ?? 1) >= CURRENT_DATA_VERSION) {
    return state;
  }

  const defaultMealIds = new Set(DEFAULT_MEALS.map((m) => m.id));
  const normalizeSlot = (slot?: string): Meal['defaultSlot'] =>
    slot === 'breakfast' || slot === 'lunch' ? slot : 'lunch';

  const customMeals = (state.meals ?? [])
    .filter((m) => !LEGACY_DEFAULT_MEAL_IDS.has(m.id) && !defaultMealIds.has(m.id))
    .map((m) => ({ ...m, defaultSlot: normalizeSlot(m.defaultSlot) }));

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

  const migratedSeries = (state.series ?? [])
    .filter((s) => s.kind === 'meal' && Boolean(s.mealId))
    .map((s) => ({
      ...s,
      slot: s.slot ? normalizeSlot(s.slot) : undefined,
    }));

  return {
    ...state,
    version: CURRENT_DATA_VERSION,
    updatedAt: new Date().toISOString(),
    meals: [...DEFAULT_MEALS, ...customMeals],
    series: migratedSeries,
    entries: (state.entries ?? []).map((e) => ({
      ...e,
      slot: normalizeSlot(e.slot),
    })),
    autoWeeklyRotation: state.autoWeeklyRotation ?? true,
    achievements: [...mergedDefaultAchs, ...customAchs],
  };
}

export function createInitialState(): AppState {
  return {
    version: CURRENT_DATA_VERSION,
    updatedAt: new Date().toISOString(),
    goals: {
      calories: 2000,
      protein: 150,
      carbs: 200,
      fat: 65,
      waterGlasses: 8,
    },
    meals: [...DEFAULT_MEALS],
    series: [],
    entries: [],
    eatenOccurrences: {},
    autoWeeklyRotation: true,
    excludedAutoKeys: [],
    achievements: [...DEFAULT_ACHIEVEMENTS],
    theme: 'system',
  };
}
