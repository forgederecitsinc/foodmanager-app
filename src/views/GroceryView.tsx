import { useMemo, useState } from 'react';
import { Check, Copy, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import type { AppState } from '../types';
import { getTodayKey } from '../utils/date';
import { buildGroceryList, formatGroceryItemLabel } from '../utils/grocery';

interface GroceryViewProps {
  state: AppState;
  onToggleItem: (key: string) => void;
  onAddExtra: (label: string) => void;
  onToggleExtra: (id: string) => void;
  onDeleteExtra: (id: string) => void;
  onClearChecked: () => void;
}

export function GroceryView({
  state,
  onToggleItem,
  onAddExtra,
  onToggleExtra,
  onDeleteExtra,
  onClearChecked,
}: GroceryViewProps) {
  const [days, setDays] = useState<7 | 14>(7);
  const [extraText, setExtraText] = useState('');
  const [copied, setCopied] = useState(false);

  const today = getTodayKey();
  const autoItems = useMemo(
    () => buildGroceryList(state, today, days),
    [state, today, days]
  );

  const checkedMap = state.groceryChecked ?? {};
  const extras = state.extraGroceryItems ?? [];

  const uncheckedAuto = autoItems.filter((i) => !checkedMap[i.key]);
  const checkedAuto = autoItems.filter((i) => Boolean(checkedMap[i.key]));
  const uncheckedExtras = extras.filter((e) => !e.checked);
  const checkedExtras = extras.filter((e) => e.checked);

  const handleCopy = async () => {
    const lines = [
      ...uncheckedAuto.map((i) => `- ${formatGroceryItemLabel(i)}`),
      ...uncheckedExtras.map((e) => `- ${e.label}`),
    ];
    if (lines.length === 0) return;
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleAddExtra = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extraText.trim()) return;
    onAddExtra(extraText);
    setExtraText('');
  };

  const totalToBuy = uncheckedAuto.length + uncheckedExtras.length;
  const totalChecked = checkedAuto.length + checkedExtras.length;

  return (
    <div className="space-y-4">
      {/* Header & Range Selector */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-sm tracking-tight">
            Grocery &amp; Pantry
          </h2>
          <span className="text-xs text-zinc-400 tabular-nums">
            {totalToBuy} left
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="grid grid-cols-2 p-0.5 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 text-[11px] font-medium">
            {([7, 14] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`px-2.5 py-1 rounded-full transition ${
                  days === d
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                    : 'text-zinc-500'
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
          <button
            onClick={handleCopy}
            disabled={totalToBuy === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-medium transition disabled:opacity-40"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      {/* Add Extra Item */}
      <form onSubmit={handleAddExtra} className="flex gap-2">
        <input
          type="text"
          value={extraText}
          onChange={(e) => setExtraText(e.target.value)}
          placeholder="Add extra item (e.g., paper towels, olive oil)..."
          className="flex-1 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 px-3.5 py-2 text-sm"
        />
        <button
          type="submit"
          className="px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium flex items-center gap-1 hover:opacity-90 transition"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </form>

      {/* To Buy / Needed */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900/80 p-4 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2">
        {totalToBuy === 0 && totalChecked === 0 ? (
          <div className="text-center py-8 space-y-2">
            <ShoppingBag className="w-6 h-6 text-zinc-300 dark:text-zinc-700 mx-auto" />
            <p className="text-xs text-zinc-400">
              Schedule meals on your Calendar for the next {days} days to
              auto-generate your grocery list.
            </p>
          </div>
        ) : totalToBuy === 0 ? (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 text-center py-4 font-medium">
            All set! Everything for the next {days} days is checked off.
          </p>
        ) : (
          <div className="space-y-1.5">
            {uncheckedAuto.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onToggleItem(item.key)}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl border border-zinc-200/70 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-left transition"
              >
                <span className="w-4.5 h-4.5 rounded-full border border-zinc-300 dark:border-zinc-600 flex-shrink-0" />
                <span className="flex-1 text-sm font-medium">
                  {formatGroceryItemLabel(item)}
                </span>
                <span className="text-[11px] text-zinc-400 tabular-nums">
                  {item.occurrences}×
                </span>
              </button>
            ))}

            {uncheckedExtras.map((extra) => (
              <div
                key={extra.id}
                className="flex items-center gap-3 p-2.5 rounded-xl border border-zinc-200/70 dark:border-zinc-800"
              >
                <button
                  type="button"
                  onClick={() => onToggleExtra(extra.id)}
                  className="w-4.5 h-4.5 rounded-full border border-zinc-300 dark:border-zinc-600 flex-shrink-0"
                  aria-label="Check item"
                />
                <span className="flex-1 text-sm font-medium">
                  {extra.label}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteExtra(extra.id)}
                  className="p-1 text-zinc-400 hover:text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Have at Home / Checked */}
      {totalChecked > 0 && (
        <div className="rounded-2xl bg-white dark:bg-zinc-900/50 p-4 border border-zinc-200/60 dark:border-zinc-800/60 space-y-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-zinc-400">
              In Pantry / Checked ({totalChecked})
            </span>
            <button
              type="button"
              onClick={onClearChecked}
              className="text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              Reset checks
            </button>
          </div>
          <div className="space-y-1.5">
            {checkedAuto.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onToggleItem(item.key)}
                className="w-full flex items-center gap-3 p-2 rounded-xl text-left opacity-55 hover:opacity-80 transition"
              >
                <span className="w-4.5 h-4.5 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 stroke-[2.5]" />
                </span>
                <span className="flex-1 text-sm line-through text-zinc-500">
                  {formatGroceryItemLabel(item)}
                </span>
              </button>
            ))}

            {checkedExtras.map((extra) => (
              <div
                key={extra.id}
                className="flex items-center gap-3 p-2 rounded-xl opacity-55"
              >
                <button
                  type="button"
                  onClick={() => onToggleExtra(extra.id)}
                  className="w-4.5 h-4.5 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0"
                >
                  <Check className="w-3 h-3 stroke-[2.5]" />
                </button>
                <span className="flex-1 text-sm line-through text-zinc-500">
                  {extra.label}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteExtra(extra.id)}
                  className="p-1 text-zinc-400 hover:text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
