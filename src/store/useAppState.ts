import { useCallback, useEffect, useState } from 'react';
import { createInitialState, migrateState } from '../data/defaults';
import type {
  Achievement,
  AppState,
  DailyGoals,
  DayMealEntry,
  Meal,
  MealPlanSeries,
  ResolvedDayMeal,
  ThemeMode,
} from '../types';
import { addDays } from '../utils/date';
import { evaluateAchievements } from '../utils/gamification';

const STATE_KEY = 'mealquest_state_v1';

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.meals)) return createInitialState();
    return migrateState(parsed);
  } catch {
    return createInitialState();
  }
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

export function useAppState() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [unlockedQueue, setUnlockedQueue] = useState<Achievement[]>([]);

  // Persist local state
  useEffect(() => {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Apply theme
  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia(
      '(prefers-color-scheme: dark)'
    ).matches;
    const isDark =
      state.theme === 'dark' || (state.theme === 'system' && prefersDark);
    root.classList.toggle('dark', isDark);
  }, [state.theme]);

  const mutate = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const nextRaw = {
        ...updater(prev),
        updatedAt: new Date().toISOString(),
      };
      const { achievements, newlyUnlocked } = evaluateAchievements(nextRaw);
      if (newlyUnlocked.length > 0) {
        setUnlockedQueue((q) => [...q, ...newlyUnlocked]);
      }
      return { ...nextRaw, achievements };
    });
  }, []);

  const dismissUnlockedToast = useCallback((id: string) => {
    setUnlockedQueue((q) => q.filter((a) => a.id !== id));
  }, []);

  const toggleMealEaten = useCallback(
    (item: ResolvedDayMeal) => {
      mutate((prev) => {
        const now = new Date().toISOString();
        if (item.source === 'entry' && item.entryId) {
          return {
            ...prev,
            entries: prev.entries.map((e) =>
              e.id === item.entryId
                ? { ...e, eaten: !e.eaten, eatenAt: !e.eaten ? now : undefined }
                : e
            ),
          };
        }
        const nextOcc = { ...prev.eatenOccurrences };
        if (nextOcc[item.key]) {
          delete nextOcc[item.key];
        } else {
          nextOcc[item.key] = now;
        }
        return { ...prev, eatenOccurrences: nextOcc };
      });
    },
    [mutate]
  );

  const addQuickEntry = useCallback(
    (entry: Omit<DayMealEntry, 'id'>) => {
      mutate((prev) => ({
        ...prev,
        entries: [...prev.entries, { ...entry, id: uid('entry') }],
      }));
    },
    [mutate]
  );

  const updateEntry = useCallback(
    (entry: DayMealEntry) => {
      mutate((prev) => ({
        ...prev,
        entries: prev.entries.map((e) => (e.id === entry.id ? entry : e)),
      }));
    },
    [mutate]
  );

  const deleteEntry = useCallback(
    (entryId: string) => {
      mutate((prev) => ({
        ...prev,
        entries: prev.entries.filter((e) => e.id !== entryId),
      }));
    },
    [mutate]
  );

  const addSeries = useCallback(
    (series: Omit<MealPlanSeries, 'id' | 'excludedDates'>) => {
      mutate((prev) => ({
        ...prev,
        series: [
          ...prev.series,
          { ...series, id: uid('series'), excludedDates: [] },
        ],
      }));
    },
    [mutate]
  );

  const deleteSeries = useCallback(
    (seriesId: string) => {
      mutate((prev) => ({
        ...prev,
        series: prev.series.filter((s) => s.id !== seriesId),
      }));
    },
    [mutate]
  );

  const excludeSeriesDate = useCallback(
    (seriesId: string, dateKey: string) => {
      mutate((prev) => ({
        ...prev,
        series: prev.series.map((s) =>
          s.id === seriesId && !s.excludedDates.includes(dateKey)
            ? { ...s, excludedDates: [...s.excludedDates, dateKey] }
            : s
        ),
      }));
    },
    [mutate]
  );

  const truncateSeriesAtDate = useCallback(
    (seriesId: string, fromDate: string) => {
      mutate((prev) => {
        const target = prev.series.find((s) => s.id === seriesId);
        if (!target) return prev;
        if (fromDate <= target.startDate) {
          return {
            ...prev,
            series: prev.series.filter((s) => s.id !== seriesId),
          };
        }
        return {
          ...prev,
          series: prev.series.map((s) =>
            s.id === seriesId
              ? {
                  ...s,
                  recurrence: {
                    ...s.recurrence,
                    untilDate: addDays(fromDate, -1),
                  },
                }
              : s
          ),
        };
      });
    },
    [mutate]
  );

  const splitSeriesFromDate = useCallback(
    (
      seriesId: string,
      fromDate: string,
      updated: Partial<Omit<MealPlanSeries, 'id'>>
    ) => {
      mutate((prev) => {
        const target = prev.series.find((s) => s.id === seriesId);
        if (!target) return prev;

        // If splitting on the very first day, just update in place
        if (fromDate <= target.startDate) {
          return {
            ...prev,
            series: prev.series.map((s) =>
              s.id === seriesId ? { ...s, ...updated } : s
            ),
          };
        }

        // End old series yesterday, start new series on fromDate
        const oldSeries: MealPlanSeries = {
          ...target,
          recurrence: {
            ...target.recurrence,
            untilDate: addDays(fromDate, -1),
          },
        };
        const newSeries: MealPlanSeries = {
          ...target,
          ...updated,
          id: uid('series'),
          startDate: fromDate,
          excludedDates: [],
        };
        return {
          ...prev,
          series: prev.series
            .map((s) => (s.id === seriesId ? oldSeries : s))
            .concat(newSeries),
        };
      });
    },
    [mutate]
  );

  const upsertMeal = useCallback(
    (meal: Meal) => {
      mutate((prev) => {
        const exists = prev.meals.some((m) => m.id === meal.id);
        return {
          ...prev,
          meals: exists
            ? prev.meals.map((m) => (m.id === meal.id ? meal : m))
            : [...prev.meals, meal],
        };
      });
    },
    [mutate]
  );

  const deleteMeal = useCallback(
    (mealId: string) => {
      mutate((prev) => ({
        ...prev,
        meals: prev.meals.filter((m) => m.id !== mealId),
        series: prev.series.filter((s) => s.mealId !== mealId),
      }));
    },
    [mutate]
  );

  const addCustomAchievement = useCallback(
    (ach: Omit<Achievement, 'id' | 'isCustom'>) => {
      mutate((prev) => ({
        ...prev,
        achievements: [
          ...prev.achievements,
          { ...ach, id: uid('ach'), isCustom: true },
        ],
      }));
    },
    [mutate]
  );

  const toggleManualAchievement = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        achievements: prev.achievements.map((a) =>
          a.id === id && a.rule.type === 'manual'
            ? {
                ...a,
                unlockedAt: a.unlockedAt ? undefined : new Date().toISOString(),
              }
            : a
        ),
      }));
    },
    [mutate]
  );

  const deleteAchievement = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        achievements: prev.achievements.filter((a) => a.id !== id),
      }));
    },
    [mutate]
  );

  const updateGoals = useCallback(
    (goals: DailyGoals) => {
      mutate((prev) => ({ ...prev, goals }));
    },
    [mutate]
  );

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      mutate((prev) => ({ ...prev, theme }));
    },
    [mutate]
  );

  const setWaterForDate = useCallback(
    (dateKey: string, glasses: number) => {
      mutate((prev) => ({
        ...prev,
        waterByDate: {
          ...(prev.waterByDate ?? {}),
          [dateKey]: Math.max(0, Math.round(glasses)),
        },
      }));
    },
    [mutate]
  );

  const toggleGroceryItem = useCallback(
    (key: string) => {
      mutate((prev) => {
        const nextChecked = { ...(prev.groceryChecked ?? {}) };
        if (nextChecked[key]) {
          delete nextChecked[key];
        } else {
          nextChecked[key] = true;
        }
        return { ...prev, groceryChecked: nextChecked };
      });
    },
    [mutate]
  );

  const addExtraGroceryItem = useCallback(
    (label: string) => {
      const trimmed = label.trim();
      if (!trimmed) return;
      mutate((prev) => ({
        ...prev,
        extraGroceryItems: [
          ...(prev.extraGroceryItems ?? []),
          { id: uid('groc'), label: trimmed, checked: false },
        ],
      }));
    },
    [mutate]
  );

  const toggleExtraGroceryItem = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        extraGroceryItems: (prev.extraGroceryItems ?? []).map((item) =>
          item.id === id ? { ...item, checked: !item.checked } : item
        ),
      }));
    },
    [mutate]
  );

  const deleteExtraGroceryItem = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        extraGroceryItems: (prev.extraGroceryItems ?? []).filter(
          (item) => item.id !== id
        ),
      }));
    },
    [mutate]
  );

  const toggleAutoWeeklyRotation = useCallback(() => {
    mutate((prev) => ({
      ...prev,
      autoWeeklyRotation: prev.autoWeeklyRotation === false,
    }));
  }, [mutate]);

  const excludeAutoKey = useCallback(
    (key: string) => {
      mutate((prev) => ({
        ...prev,
        excludedAutoKeys: [...(prev.excludedAutoKeys ?? []), key],
      }));
    },
    [mutate]
  );

  const clearCheckedGrocery = useCallback(() => {
    mutate((prev) => ({
      ...prev,
      groceryChecked: {},
      extraGroceryItems: (prev.extraGroceryItems ?? []).filter(
        (item) => !item.checked
      ),
    }));
  }, [mutate]);

  const replaceState = useCallback((next: AppState) => {
    setState(migrateState(next));
  }, []);

  const resetState = useCallback(() => {
    setState(createInitialState());
  }, []);

  return {
    state,
    unlockedQueue,
    dismissUnlockedToast,
    toggleMealEaten,
    addQuickEntry,
    updateEntry,
    deleteEntry,
    addSeries,
    deleteSeries,
    excludeSeriesDate,
    truncateSeriesAtDate,
    splitSeriesFromDate,
    upsertMeal,
    deleteMeal,
    addCustomAchievement,
    toggleManualAchievement,
    deleteAchievement,
    updateGoals,
    setTheme,
    setWaterForDate,
    toggleAutoWeeklyRotation,
    excludeAutoKey,
    toggleGroceryItem,
    addExtraGroceryItem,
    toggleExtraGroceryItem,
    deleteExtraGroceryItem,
    clearCheckedGrocery,
    replaceState,
    resetState,
  };
}
