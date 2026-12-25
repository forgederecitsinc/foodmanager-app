import { useEffect, useRef, useState } from 'react';
import {
  Download,
  RotateCcw,
  Upload,
  Check,
  AlertCircle,
  Smartphone,
} from 'lucide-react';
import type { AppState, DailyGoals, ThemeMode } from '../types';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface SettingsViewProps {
  state: AppState;
  onUpdateGoals: (goals: DailyGoals) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onReplaceState: (next: AppState) => void;
  onResetState: () => void;
}

export function SettingsView({
  state,
  onUpdateGoals,
  onSetTheme,
  onReplaceState,
  onResetState,
}: SettingsViewProps) {
  const [goals, setGoals] = useState<DailyGoals>(state.goals);
  const [goalsSaved, setGoalsSaved] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsStandalone(
      window.matchMedia('(display-mode: standalone)').matches ||
        Boolean((navigator as { standalone?: boolean }).standalone)
    );
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGoals(goals);
    setGoalsSaved(true);
    setTimeout(() => setGoalsSaved(false), 2000);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mealquest-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (parsed && Array.isArray(parsed.meals)) {
          onReplaceState(parsed);
          setBackupError(null);
          setBackupMessage('Imported JSON backup successfully.');
        } else {
          setBackupError('Invalid JSON backup file.');
        }
      } catch {
        setBackupError('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4">
      {/* Daily Nutrition Targets */}
      <form
        onSubmit={handleSaveGoals}
        className="rounded-2xl bg-white dark:bg-zinc-900/80 p-4 border border-zinc-200/80 dark:border-zinc-800/80 space-y-3"
      >
        <h2 className="font-semibold text-sm tracking-tight">
          Daily Nutrition Targets
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-zinc-500 mb-1">
              Calories (kcal)
            </label>
            <input
              type="number"
              min="500"
              value={goals.calories}
              onChange={(e) =>
                setGoals({ ...goals, calories: Number(e.target.value) })
              }
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-emerald-600 mb-1">
              Protein (g)
            </label>
            <input
              type="number"
              min="0"
              value={goals.protein}
              onChange={(e) =>
                setGoals({ ...goals, protein: Number(e.target.value) })
              }
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-amber-600 mb-1">
              Carbs (g)
            </label>
            <input
              type="number"
              min="0"
              value={goals.carbs}
              onChange={(e) =>
                setGoals({ ...goals, carbs: Number(e.target.value) })
              }
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-rose-600 mb-1">Fat (g)</label>
            <input
              type="number"
              min="0"
              value={goals.fat}
              onChange={(e) =>
                setGoals({ ...goals, fat: Number(e.target.value) })
              }
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs text-sky-600 mb-1">
              Water Goal (glasses/day · 250ml each)
            </label>
            <input
              type="number"
              min="1"
              max="30"
              value={goals.waterGlasses ?? 8}
              onChange={(e) =>
                setGoals({
                  ...goals,
                  waterGlasses: Math.max(1, Number(e.target.value)),
                })
              }
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-medium text-sm transition flex items-center justify-center gap-1.5"
        >
          {goalsSaved ? (
            <>
              <Check className="w-4 h-4" /> Saved
            </>
          ) : (
            'Save Targets'
          )}
        </button>
      </form>

      {/* Appearance */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900/80 p-4 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2.5">
        <h2 className="font-semibold text-sm tracking-tight">Appearance</h2>
        <div className="grid grid-cols-3 gap-2">
          {(['light', 'dark', 'system'] as const).map((t) => (
            <button
              key={t}
              onClick={() => onSetTheme(t)}
              className={`py-2 rounded-xl text-xs font-medium capitalize border transition ${
                state.theme === t
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Install App (PWA) */}
      {!isStandalone && (
        <div className="rounded-2xl bg-white dark:bg-zinc-900/80 p-4 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2.5">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-500" />
            <h2 className="font-semibold text-sm tracking-tight">
              Install Mobile App
            </h2>
          </div>
          {installPrompt ? (
            <button
              type="button"
              onClick={handleInstall}
              className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium text-xs hover:opacity-90 transition"
            >
              Add MealQuest to Home Screen
            </button>
          ) : (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              On iPhone/iPad (Safari), tap <strong>Share</strong> →{' '}
              <strong>Add to Home Screen</strong>. On Android (Chrome), open the
              browser menu → <strong>Install app</strong>.
            </p>
          )}
        </div>
      )}

      {/* Backup & Reset */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900/80 p-4 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2.5">
        <h2 className="font-semibold text-sm tracking-tight">Local Backup</h2>
        {backupError && (
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{backupError}</span>
          </div>
        )}
        {backupMessage && !backupError && (
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs">
            {backupMessage}
          </div>
        )}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-medium flex items-center justify-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-medium flex items-center justify-center gap-1.5 transition"
          >
            <Upload className="w-3.5 h-3.5" />
            Import
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all local data to starter defaults?')) {
                onResetState();
              }
            }}
            className="py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100 text-xs font-medium flex items-center justify-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={handleImportJson}
          className="hidden"
        />
      </div>
    </div>
  );
}
