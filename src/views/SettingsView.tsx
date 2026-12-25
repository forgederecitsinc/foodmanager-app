import { useRef, useState } from 'react';
import {
  Cloud,
  Download,
  RefreshCw,
  RotateCcw,
  Upload,
  Check,
  AlertCircle,
} from 'lucide-react';
import type {
  AppState,
  DailyGoals,
  GistSyncConfig,
  ThemeMode,
} from '../types';
import {
  createSyncGist,
  pullFromGist,
  pushToGist,
  smartSyncGist,
} from '../utils/gistSync';

interface SettingsViewProps {
  state: AppState;
  syncConfig: GistSyncConfig;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  syncError: string | null;
  onUpdateSyncConfig: (cfg: GistSyncConfig) => void;
  onSetSyncStatus: (s: 'idle' | 'syncing' | 'synced' | 'error') => void;
  onSetSyncError: (err: string | null) => void;
  onUpdateGoals: (goals: DailyGoals) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onReplaceState: (next: AppState) => void;
  onResetState: () => void;
}

export function SettingsView({
  state,
  syncConfig,
  syncStatus,
  syncError,
  onUpdateSyncConfig,
  onSetSyncStatus,
  onSetSyncError,
  onUpdateGoals,
  onSetTheme,
  onReplaceState,
  onResetState,
}: SettingsViewProps) {
  const [goals, setGoals] = useState<DailyGoals>(state.goals);
  const [goalsSaved, setGoalsSaved] = useState(false);
  const [token, setToken] = useState(syncConfig.token);
  const [gistId, setGistId] = useState(syncConfig.gistId);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGoals(goals);
    setGoalsSaved(true);
    setTimeout(() => setGoalsSaved(false), 2000);
  };

  const handleCreateGist = async () => {
    if (!token.trim()) {
      onSetSyncError('Enter your GitHub Personal Access Token first.');
      return;
    }
    try {
      onSetSyncStatus('syncing');
      onSetSyncError(null);
      const newId = await createSyncGist(token, state);
      setGistId(newId);
      onUpdateSyncConfig({
        token: token.trim(),
        gistId: newId,
        lastSyncedAt: new Date().toISOString(),
      });
      onSetSyncStatus('synced');
      setSyncMessage(`Created private Gist: ${newId}`);
    } catch (err) {
      onSetSyncStatus('error');
      onSetSyncError(err instanceof Error ? err.message : 'Failed to create Gist');
    }
  };

  const handleSmartSync = async () => {
    if (!token.trim() || !gistId.trim()) {
      onSetSyncError('Both GitHub Token and Gist ID are required.');
      return;
    }
    try {
      onSetSyncStatus('syncing');
      onSetSyncError(null);
      const res = await smartSyncGist(token, gistId, state);
      if (res.action === 'pulled') {
        onReplaceState(res.state);
      }
      onUpdateSyncConfig({
        token: token.trim(),
        gistId: gistId.trim(),
        lastSyncedAt: new Date().toISOString(),
      });
      onSetSyncStatus('synced');
      setSyncMessage(
        res.action === 'pulled'
          ? 'Pulled newer data from GitHub Gist.'
          : res.action === 'pushed'
            ? 'Pushed local changes to GitHub Gist.'
            : 'Already up to date!'
      );
    } catch (err) {
      onSetSyncStatus('error');
      onSetSyncError(err instanceof Error ? err.message : 'Sync failed');
    }
  };

  const handlePull = async () => {
    if (!token.trim() || !gistId.trim()) return;
    try {
      onSetSyncStatus('syncing');
      onSetSyncError(null);
      const remote = await pullFromGist(token, gistId);
      onReplaceState(remote);
      onUpdateSyncConfig({
        token: token.trim(),
        gistId: gistId.trim(),
        lastSyncedAt: new Date().toISOString(),
      });
      onSetSyncStatus('synced');
      setSyncMessage('Pulled data from GitHub Gist.');
    } catch (err) {
      onSetSyncStatus('error');
      onSetSyncError(err instanceof Error ? err.message : 'Pull failed');
    }
  };

  const handlePush = async () => {
    if (!token.trim() || !gistId.trim()) return;
    try {
      onSetSyncStatus('syncing');
      onSetSyncError(null);
      await pushToGist(token, gistId, state);
      onUpdateSyncConfig({
        token: token.trim(),
        gistId: gistId.trim(),
        lastSyncedAt: new Date().toISOString(),
      });
      onSetSyncStatus('synced');
      setSyncMessage('Pushed local data to GitHub Gist.');
    } catch (err) {
      onSetSyncStatus('error');
      onSetSyncError(err instanceof Error ? err.message : 'Push failed');
    }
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
          setSyncMessage('Imported JSON backup successfully.');
        }
      } catch {
        onSetSyncError('Invalid JSON backup file.');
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
            <label className="block text-xs text-slate-500 mb-1">
              Calories (kcal)
            </label>
            <input
              type="number"
              min="500"
              value={goals.calories}
              onChange={(e) =>
                setGoals({ ...goals, calories: Number(e.target.value) })
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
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
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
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
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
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
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm transition flex items-center justify-center gap-1.5"
        >
          {goalsSaved ? (
            <>
              <Check className="w-4 h-4" /> Saved!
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
              className={`py-2 rounded-xl text-xs font-semibold capitalize border transition ${
                state.theme === t
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* GitHub Gist Sync */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900/80 p-4 border border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-emerald-500" />
            <h2 className="font-semibold text-sm tracking-tight">
              GitHub Gist Sync
            </h2>
          </div>
          <span className="text-[11px] font-medium text-slate-400 capitalize">
            {syncStatus}
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Sync your meals, calendar, and achievements across your phone and
          computer using a private GitHub Gist. Create a GitHub Personal Access
          Token (classic) with only the{' '}
          <code className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
            gist
          </code>{' '}
          scope.
        </p>

        <div className="space-y-2">
          <input
            type="password"
            placeholder="GitHub Personal Access Token (ghp_...)"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Private Gist ID (leave empty & click Create New)"
            value={gistId}
            onChange={(e) => setGistId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </div>

        {syncError && (
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{syncError}</span>
          </div>
        )}
        {syncMessage && !syncError && (
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs">
            {syncMessage}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCreateGist}
            className="py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition"
          >
            Create New Gist
          </button>
          <button
            type="button"
            onClick={handleSmartSync}
            className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Smart Sync
          </button>
          <button
            type="button"
            onClick={handlePull}
            className="py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            Pull from Gist
          </button>
          <button
            type="button"
            onClick={handlePush}
            className="py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            Push to Gist
          </button>
        </div>
      </div>

      {/* Backup & Reset */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900/80 p-4 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2.5">
        <h2 className="font-semibold text-sm tracking-tight">Local Backup</h2>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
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
            className="py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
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
