export interface NutritionPer100g {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface WorldFoodItem {
  id: string;
  name: string;
  brand?: string;
  servingSize?: string;
  source: 'openfoodfacts' | 'usda';
  per100g: NutritionPer100g;
}

export function calculateCaloriesFromMacros(
  protein: number,
  carbs: number,
  fat: number
): number {
  return Math.max(0, Math.round(protein * 4 + carbs * 4 + fat * 9));
}

export function scaleNutritionByGrams(
  per100g: NutritionPer100g,
  grams: number
): NutritionPer100g {
  const factor = Math.max(0, grams) / 100;
  return {
    calories: Math.round(per100g.calories * factor),
    protein: Math.round(per100g.protein * factor),
    carbs: Math.round(per100g.carbs * factor),
    fat: Math.round(per100g.fat * factor),
  };
}

function cleanBrand(brands?: string[] | string): string | undefined {
  if (!brands) return undefined;
  const raw = Array.isArray(brands) ? brands[0] : brands;
  if (!raw) return undefined;
  return raw.replace(/^[a-z]{2}:/i, '').trim() || undefined;
}

interface OffHit {
  code?: string;
  product_name?: string;
  brands?: string[] | string;
  serving_size?: string;
  nutriments?: Record<string, number | undefined>;
}

interface UsdaFood {
  fdcId: number;
  description?: string;
  brandName?: string;
  brandOwner?: string;
  foodNutrients?: Array<{
    nutrientId?: number;
    nutrientName?: string;
    value?: number;
  }>;
}

async function searchOpenFoodFacts(
  query: string,
  signal?: AbortSignal
): Promise<WorldFoodItem[]> {
  const url = `https://search.openfoodfacts.org/search?q=${encodeURIComponent(
    query
  )}&page_size=15&fields=code,product_name,brands,nutriments,serving_size`;

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Open Food Facts error (${res.status})`);
  const data = (await res.json()) as { hits?: OffHit[] };
  const hits = data.hits ?? [];

  const results: WorldFoodItem[] = [];
  for (const hit of hits) {
    if (!hit.product_name || !hit.nutriments) continue;
    const n = hit.nutriments;
    const protein = Number(n.proteins_100g ?? 0);
    const carbs = Number(n.carbohydrates_100g ?? 0);
    const fat = Number(n.fat_100g ?? 0);
    const rawKcal = n['energy-kcal_100g'];
    const calories =
      typeof rawKcal === 'number' && !Number.isNaN(rawKcal)
        ? Math.round(rawKcal)
        : calculateCaloriesFromMacros(protein, carbs, fat);

    if (calories === 0 && protein === 0 && carbs === 0 && fat === 0) continue;

    results.push({
      id: hit.code ?? hit.product_name,
      name: hit.product_name.trim(),
      brand: cleanBrand(hit.brands),
      servingSize: hit.serving_size,
      source: 'openfoodfacts',
      per100g: {
        calories,
        protein: Math.round(protein * 10) / 10,
        carbs: Math.round(carbs * 10) / 10,
        fat: Math.round(fat * 10) / 10,
      },
    });
  }
  return results;
}

async function searchUsdaFallback(
  query: string,
  signal?: AbortSignal
): Promise<WorldFoodItem[]> {
  const url = `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&query=${encodeURIComponent(
    query
  )}&pageSize=10`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`USDA error (${res.status})`);
  const data = (await res.json()) as { foods?: UsdaFood[] };
  const foods = data.foods ?? [];

  return foods
    .map((f): WorldFoodItem | null => {
      if (!f.description) return null;
      const nutrients = f.foodNutrients ?? [];
      const getVal = (id: number) =>
        nutrients.find((n) => n.nutrientId === id)?.value ?? 0;

      const protein = getVal(1003);
      const fat = getVal(1004);
      const carbs = getVal(1005);
      const rawKcal = getVal(1008);
      const calories =
        rawKcal > 0
          ? Math.round(rawKcal)
          : calculateCaloriesFromMacros(protein, carbs, fat);

      if (calories === 0 && protein === 0 && carbs === 0 && fat === 0) {
        return null;
      }

      return {
        id: String(f.fdcId),
        name: f.description,
        brand: f.brandName || f.brandOwner,
        source: 'usda',
        per100g: {
          calories,
          protein: Math.round(protein * 10) / 10,
          carbs: Math.round(carbs * 10) / 10,
          fat: Math.round(fat * 10) / 10,
        },
      };
    })
    .filter((x): x is WorldFoodItem => x !== null);
}

export async function searchWorldFoods(
  query: string,
  signal?: AbortSignal
): Promise<WorldFoodItem[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  try {
    const offResults = await searchOpenFoodFacts(trimmed, signal);
    if (offResults.length > 0) return offResults;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
  }

  return searchUsdaFallback(trimmed, signal);
}
