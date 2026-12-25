import type { Achievement, AppState } from '../types';
import { addDays, getTodayKey } from './date';
import {
  getActiveDatesInState,
  getDayTotals,
  getResolvedMealsForDate,
} from './recurrence';

export const XP_PER_MEAL = 15;
export const XP_FULL_DAY_BONUS = 25;
export const XP_WATER_GOAL_BONUS = 15;

export interface LevelInfo {
  level: number;
  title: string;
  totalXp: number;
  levelStartXp: number;
  nextLevelXp: number;
  progressPct: number;
}

const LEVEL_TITLES = [
  'Kitchen Novice',
  'Prep Apprentice',
  'Macro Tracker',
  'Balanced Chef',
  'Nutrition Ranger',
  'Habit Master',
  'Culinary Legend',
];

export function getLevelInfo(totalXp: number): LevelInfo {
  // Smooth quadratic progression: level L starts at 50 * (L-1)^2
  const level = Math.floor(Math.sqrt(totalXp / 50)) + 1;
  const levelStartXp = 50 * (level - 1) * (level - 1);
  const nextLevelXp = 50 * level * level;
  const span = Math.max(1, nextLevelXp - levelStartXp);
  const progressPct = Math.min(
    100,
    Math.round(((totalXp - levelStartXp) / span) * 100)
  );
  const title =
    LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

  return {
    level,
    title,
    totalXp,
    levelStartXp,
    nextLevelXp,
    progressPct,
  };
}

export interface GamificationStats {
  totalMealsEaten: number;
  currentStreak: number;
  longestStreak: number;
  calorieGoalDays: number;
  proteinGoalDays: number;
  waterGoalDays: number;
  fullDaysCompleted: number;
  plansCreated: number;
  totalXp: number;
  levelInfo: LevelInfo;
}

export function computeGamificationStats(state: AppState): GamificationStats {
  const activeDates = getActiveDatesInState(state);
  const activeSet = new Set(activeDates);

  let totalMealsEaten = 0;
  let calorieGoalDays = 0;
  let proteinGoalDays = 0;
  let fullDaysCompleted = 0;

  for (const dateKey of activeDates) {
    const resolved = getResolvedMealsForDate(state, dateKey);
    const totals = getDayTotals(resolved);
    totalMealsEaten += totals.eatenCount;

    if (totals.totalCount > 0 && totals.eatenCount === totals.totalCount) {
      fullDaysCompleted += 1;
    }
    if (
      totals.calories >= state.goals.calories * 0.85 &&
      totals.calories <= state.goals.calories * 1.15
    ) {
      calorieGoalDays += 1;
    }
    if (totals.protein >= state.goals.protein * 0.9) {
      proteinGoalDays += 1;
    }
  }

  // Current streak (counting backwards from today, or yesterday if today has no logged meal yet)
  const today = getTodayKey();
  let streakCursor = activeSet.has(today) ? today : addDays(today, -1);
  let currentStreak = 0;
  while (activeSet.has(streakCursor)) {
    currentStreak += 1;
    streakCursor = addDays(streakCursor, -1);
  }

  // Longest streak
  let longestStreak = 0;
  let run = 0;
  for (let i = 0; i < activeDates.length; i++) {
    if (i === 0 || addDays(activeDates[i - 1], 1) === activeDates[i]) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
  }

  const waterTarget = state.goals.waterGlasses ?? 8;
  const waterGoalDays = Object.values(state.waterByDate ?? {}).filter(
    (count) => count >= waterTarget
  ).length;

  const achievementXp = state.achievements
    .filter((a) => Boolean(a.unlockedAt))
    .reduce((sum, a) => sum + a.xpReward, 0);

  const totalXp =
    totalMealsEaten * XP_PER_MEAL +
    fullDaysCompleted * XP_FULL_DAY_BONUS +
    waterGoalDays * XP_WATER_GOAL_BONUS +
    achievementXp;

  return {
    totalMealsEaten,
    currentStreak,
    longestStreak,
    calorieGoalDays,
    proteinGoalDays,
    waterGoalDays,
    fullDaysCompleted,
    plansCreated: state.series.length,
    totalXp,
    levelInfo: getLevelInfo(totalXp),
  };
}

export function getAchievementProgress(
  achievement: Achievement,
  stats: GamificationStats
): { current: number; target: number; pct: number } {
  const target = Math.max(1, achievement.rule.target);
  if (achievement.unlockedAt) {
    return { current: target, target, pct: 100 };
  }
  let current = 0;
  switch (achievement.rule.type) {
    case 'meals_eaten':
      current = stats.totalMealsEaten;
      break;
    case 'streak_days':
      current = stats.longestStreak;
      break;
    case 'calorie_goal_days':
      current = stats.calorieGoalDays;
      break;
    case 'protein_goal_days':
      current = stats.proteinGoalDays;
      break;
    case 'water_goal_days':
      current = stats.waterGoalDays;
      break;
    case 'plans_created':
      current = stats.plansCreated;
      break;
    case 'manual':
      current = achievement.unlockedAt ? 1 : 0;
      break;
  }
  const pct = Math.min(100, Math.round((current / target) * 100));
  return { current: Math.min(current, target), target, pct };
}

export function evaluateAchievements(state: AppState): {
  achievements: Achievement[];
  newlyUnlocked: Achievement[];
} {
  const stats = computeGamificationStats(state);
  const now = new Date().toISOString();
  const newlyUnlocked: Achievement[] = [];

  const achievements = state.achievements.map((ach) => {
    if (ach.unlockedAt || ach.rule.type === 'manual') return ach;
    const { current, target } = getAchievementProgress(ach, stats);
    if (current >= target) {
      const unlocked = { ...ach, unlockedAt: now };
      newlyUnlocked.push(unlocked);
      return unlocked;
    }
    return ach;
  });

  return { achievements, newlyUnlocked };
}
