export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Meal {
  id: string;
  name: string;
  emoji: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  defaultSlot: MealSlot;
  notes?: string;
}

export interface TemplateItem {
  mealId: string;
  slot: MealSlot;
  servings: number;
}

export interface DayTemplate {
  id: string;
  name: string;
  emoji: string;
  items: TemplateItem[];
}

export type RecurrenceType = 'once' | 'daily' | 'weekly' | 'weekdays';

export interface RecurrenceRule {
  type: RecurrenceType;
  /** 0 = Sunday .. 6 = Saturday */
  weekdays?: number[];
  /** Inclusive YYYY-MM-DD end date */
  untilDate: string;
}

export interface MealPlanSeries {
  id: string;
  kind: 'meal' | 'template';
  mealId?: string;
  templateId?: string;
  slot?: MealSlot;
  servings: number;
  /** Inclusive YYYY-MM-DD start date */
  startDate: string;
  recurrence: RecurrenceRule;
  /** YYYY-MM-DD dates excluded (deleted or overridden for single day) */
  excludedDates: string[];
}

export interface DayMealEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mealId?: string;
  name: string;
  emoji: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  slot: MealSlot;
  servings: number;
  eaten: boolean;
  eatenAt?: string;
  /** Present if created by overriding a single occurrence of a series */
  seriesId?: string;
}

/** Resolved item for rendering a specific date */
export interface ResolvedDayMeal {
  key: string; // unique per item on that date
  source: 'entry' | 'series';
  entryId?: string;
  seriesId?: string;
  mealId?: string;
  date: string;
  name: string;
  emoji: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  slot: MealSlot;
  servings: number;
  eaten: boolean;
  eatenAt?: string;
}

export type AchievementRuleType =
  | 'meals_eaten'
  | 'streak_days'
  | 'calorie_goal_days'
  | 'protein_goal_days'
  | 'plans_created'
  | 'manual';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  isCustom: boolean;
  rule: {
    type: AchievementRuleType;
    target: number;
  };
  unlockedAt?: string;
}

export interface DailyGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppState {
  version: number;
  updatedAt: string;
  goals: DailyGoals;
  meals: Meal[];
  templates: DayTemplate[];
  series: MealPlanSeries[];
  entries: DayMealEntry[];
  /** Key: `${date}::${seriesId}::${slot}::${mealId}` -> ISO timestamp */
  eatenOccurrences: Record<string, string>;
  achievements: Achievement[];
  theme: ThemeMode;
}

export interface GistSyncConfig {
  token: string;
  gistId: string;
  lastSyncedAt?: string;
}
