import type { AppState } from '../types';
import { addDays } from './date';
import { getResolvedMealsForDate } from './recurrence';

export interface ParsedIngredient {
  name: string;
  amount?: number;
  unit?: string;
}

export interface GroceryItem {
  key: string;
  name: string;
  amount?: number;
  unit?: string;
  occurrences: number;
}

export function parseIngredient(raw: string): ParsedIngredient | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;

  // Match e.g. "60g oats", "250ml 2% milk", "3 eggs", "1 orange", "1.5 tbsp olive oil"
  const match = cleaned.match(
    /^(\d+(?:\.\d+)?)\s*(g|kg|ml|l|oz|lb|cup|cups|tbsp|tsp)?\s+(.+)$/i
  );
  if (match) {
    const amount = Number(match[1]);
    const unit = match[2] ? match[2].toLowerCase() : '';
    const name = match[3].trim();
    return { name, amount, unit };
  }

  return { name: cleaned };
}

export function parseIngredientsList(notes?: string): ParsedIngredient[] {
  if (!notes) return [];
  return notes
    .split(/[,\n]/)
    .map(parseIngredient)
    .filter((x): x is ParsedIngredient => x !== null);
}

export function buildGroceryList(
  state: AppState,
  startDate: string,
  days: number
): GroceryItem[] {
  const mealMap = new Map(state.meals.map((m) => [m.id, m]));
  const aggregated = new Map<string, GroceryItem>();

  for (let i = 0; i < days; i++) {
    const dateKey = addDays(startDate, i);
    const resolved = getResolvedMealsForDate(state, dateKey);

    for (const item of resolved) {
      const meal = item.mealId ? mealMap.get(item.mealId) : undefined;
      const ingredients = parseIngredientsList(meal?.notes);

      if (ingredients.length === 0) {
        const key = `meal:${item.name.toLowerCase()}`;
        const existing = aggregated.get(key);
        if (existing) {
          existing.occurrences += 1;
        } else {
          aggregated.set(key, {
            key,
            name: item.name,
            occurrences: 1,
          });
        }
        continue;
      }

      for (const ing of ingredients) {
        const normName = ing.name.toLowerCase();
        const unit = ing.unit ?? '';
        const key = `${normName}::${unit}`;
        const scaledAmount =
          typeof ing.amount === 'number'
            ? Math.round(ing.amount * item.servings * 10) / 10
            : undefined;

        const existing = aggregated.get(key);
        if (existing) {
          existing.occurrences += 1;
          if (
            typeof existing.amount === 'number' &&
            typeof scaledAmount === 'number'
          ) {
            existing.amount =
              Math.round((existing.amount + scaledAmount) * 10) / 10;
          }
        } else {
          aggregated.set(key, {
            key,
            name: ing.name,
            amount: scaledAmount,
            unit: unit || undefined,
            occurrences: 1,
          });
        }
      }
    }
  }

  return Array.from(aggregated.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

export function formatGroceryItemLabel(item: GroceryItem): string {
  if (typeof item.amount === 'number') {
    return item.unit
      ? `${item.amount}${item.unit} ${item.name}`
      : `${item.amount} ${item.name}`;
  }
  return item.occurrences > 1 ? `${item.name} (${item.occurrences}×)` : item.name;
}
