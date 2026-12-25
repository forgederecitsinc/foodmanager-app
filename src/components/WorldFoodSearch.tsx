import { useEffect, useState } from 'react';
import { Globe, Loader2, Search } from 'lucide-react';
import {
  scaleNutritionByGrams,
  searchWorldFoods,
  type WorldFoodItem,
} from '../utils/foodSearch';

export interface SelectedWorldFood {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  grams: number;
}

interface WorldFoodSearchProps {
  actionLabel?: string;
  onSelect: (food: SelectedWorldFood) => void;
}

export function WorldFoodSearch({
  actionLabel = 'Use This Food',
  onSelect,
}: WorldFoodSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<WorldFoodItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<WorldFoodItem | null>(null);
  const [grams, setGrams] = useState(100);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setError(null);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);
        const items = await searchWorldFoods(q, controller.signal);
        setResults(items);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError('Could not reach global food database. Check your connection.');
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const scaled = selected
    ? scaleNutritionByGrams(selected.per100g, grams)
    : null;

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(null);
          }}
          placeholder="Search any food in the world (e.g., banana, paneer, oreo)..."
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-9 pr-9 py-2.5 text-sm"
        />
        {loading && (
          <Loader2 className="w-4 h-4 text-emerald-500 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
        )}
      </div>

      {error && <p className="text-xs text-rose-500">{error}</p>}

      {!selected && results.length > 0 && (
        <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
          {results.map((item) => (
            <button
              key={`${item.source}-${item.id}`}
              type="button"
              onClick={() => {
                setSelected(item);
                setGrams(100);
              }}
              className="w-full text-left p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 hover:border-emerald-500 bg-slate-50/70 dark:bg-slate-800/60 transition"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-xs truncate">
                  {item.name}
                </span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                  {item.per100g.calories} kcal/100g
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {item.brand && <span className="truncate">{item.brand} •</span>}
                <span>
                  P {item.per100g.protein}g • C {item.per100g.carbs}g • F{' '}
                  {item.per100g.fat}g
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {!selected && !loading && query.trim().length >= 2 && results.length === 0 && !error && (
        <p className="text-xs text-slate-400 text-center py-3">
          No matching foods found. Try another keyword or use Custom Entry.
        </p>
      )}

      {!selected && query.trim().length < 2 && (
        <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
          <Globe className="w-4 h-4 flex-shrink-0 text-emerald-500" />
          <span>
            Powered by Open Food Facts &amp; USDA — search millions of foods
            worldwide.
          </span>
        </div>
      )}

      {selected && scaled && (
        <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-bold text-sm">{selected.name}</div>
              {selected.brand && (
                <div className="text-xs text-slate-500">{selected.brand}</div>
              )}
              {selected.servingSize && (
                <div className="text-[11px] text-slate-400">
                  Listed serving: {selected.servingSize}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-xs text-slate-500 hover:underline"
            >
              Change
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Portion (grams)
              </label>
              <div className="flex gap-1">
                {[50, 100, 150, 200].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setGrams(preset)}
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold transition ${
                      grams === preset
                        ? 'bg-emerald-500 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {preset}g
                  </button>
                ))}
              </div>
            </div>
            <input
              type="number"
              min="1"
              value={grams}
              onChange={(e) => setGrams(Math.max(0, Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-4 gap-2 text-center bg-white dark:bg-slate-900 rounded-xl p-2 border border-slate-200/70 dark:border-slate-800">
            <div>
              <div className="text-sm font-bold">{scaled.calories}</div>
              <div className="text-[10px] text-slate-400">kcal</div>
            </div>
            <div>
              <div className="text-sm font-bold text-emerald-600">
                {scaled.protein}g
              </div>
              <div className="text-[10px] text-slate-400">Protein</div>
            </div>
            <div>
              <div className="text-sm font-bold text-amber-600">
                {scaled.carbs}g
              </div>
              <div className="text-[10px] text-slate-400">Carbs</div>
            </div>
            <div>
              <div className="text-sm font-bold text-rose-600">
                {scaled.fat}g
              </div>
              <div className="text-[10px] text-slate-400">Fat</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onSelect({
                name: selected.brand
                  ? `${selected.name} (${selected.brand})`
                  : selected.name,
                calories: scaled.calories,
                protein: scaled.protein,
                carbs: scaled.carbs,
                fat: scaled.fat,
                grams,
              })
            }
            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}
