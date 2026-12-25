import { CalendarOff, Repeat, X } from 'lucide-react';
import type { ResolvedDayMeal } from '../types';

interface SeriesActionModalProps {
  item: ResolvedDayMeal;
  onClose: () => void;
  onThisDayOnly: () => void;
  onEndFuture: () => void;
  onDeleteEntireSeries: () => void;
}

export function SeriesActionModal({
  item,
  onClose,
  onThisDayOnly,
  onEndFuture,
  onDeleteEntireSeries,
}: SeriesActionModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xl">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-base">Remove Repeating Meal</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          <span className="font-medium text-slate-700 dark:text-slate-200">
            {item.emoji} {item.name}
          </span>{' '}
          is part of a repeating calendar plan. How would you like to remove it?
        </p>

        <div className="space-y-2">
          <button
            onClick={() => {
              onThisDayOnly();
              onClose();
            }}
            className="w-full flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition"
          >
            <CalendarOff className="w-4 h-4 text-amber-500 flex-shrink-0" />
            <div>
              <div className="text-sm font-semibold">This day only</div>
              <div className="text-xs text-slate-500">
                Skip on {item.date}, keep other days
              </div>
            </div>
          </button>

          <button
            onClick={() => {
              onEndFuture();
              onClose();
            }}
            className="w-full flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition"
          >
            <Repeat className="w-4 h-4 text-indigo-500 flex-shrink-0" />
            <div>
              <div className="text-sm font-semibold">
                This &amp; all future days
              </div>
              <div className="text-xs text-slate-500">
                Stop repeating from {item.date} onward
              </div>
            </div>
          </button>

          <button
            onClick={() => {
              onDeleteEntireSeries();
              onClose();
            }}
            className="w-full flex items-center gap-3 p-3 rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/20 hover:bg-rose-100/60 dark:hover:bg-rose-950/40 text-left text-rose-600 dark:text-rose-400 transition"
          >
            <X className="w-4 h-4 flex-shrink-0" />
            <div>
              <div className="text-sm font-semibold">Delete entire series</div>
              <div className="text-xs opacity-80">
                Remove all past &amp; future occurrences
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
