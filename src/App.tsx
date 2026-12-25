import { useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Settings,
  Trophy,
  Utensils,
  X,
} from 'lucide-react';
import { QuickAddModal } from './components/QuickAddModal';
import { ScheduleModal } from './components/ScheduleModal';
import { SeriesActionModal } from './components/SeriesActionModal';
import { useAppState } from './store/useAppState';
import type { MealSlot, ResolvedDayMeal } from './types';
import { getTodayKey } from './utils/date';
import { computeGamificationStats } from './utils/gamification';
import { getResolvedMealsForDate } from './utils/recurrence';
import { AchievementsView } from './views/AchievementsView';
import { CalendarView } from './views/CalendarView';
import { MealsView } from './views/MealsView';
import { SettingsView } from './views/SettingsView';
import { TodayView } from './views/TodayView';

type Tab = 'today' | 'calendar' | 'meals' | 'achievements' | 'settings';

export function App() {
  const {
    state,
    syncConfig,
    setSyncConfig,
    syncStatus,
    syncError,
    setSyncStatus,
    setSyncError,
    unlockedQueue,
    dismissUnlockedToast,
    toggleMealEaten,
    addQuickEntry,
    deleteEntry,
    addSeries,
    deleteSeries,
    excludeSeriesDate,
    truncateSeriesAtDate,
    upsertMeal,
    deleteMeal,
    upsertTemplate,
    deleteTemplate,
    addCustomAchievement,
    toggleManualAchievement,
    deleteAchievement,
    updateGoals,
    setTheme,
    replaceState,
    resetState,
  } = useAppState();

  const [tab, setTab] = useState<Tab>('today');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayKey());
  const [quickAddSlot, setQuickAddSlot] = useState<MealSlot | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [pendingSeriesDelete, setPendingSeriesDelete] =
    useState<ResolvedDayMeal | null>(null);

  const resolvedMeals = useMemo(
    () => getResolvedMealsForDate(state, selectedDate),
    [state, selectedDate]
  );
  const stats = useMemo(() => computeGamificationStats(state), [state]);

  const handleDeleteResolvedMeal = (item: ResolvedDayMeal) => {
    if (item.source === 'entry' && item.entryId) {
      deleteEntry(item.entryId);
    } else if (item.source === 'series' && item.seriesId) {
      setPendingSeriesDelete(item);
    }
  };

  const navItems: Array<{ id: Tab; label: string; icon: typeof CheckCircle2 }> =
    [
      { id: 'today', label: 'Today', icon: CheckCircle2 },
      { id: 'calendar', label: 'Calendar', icon: CalendarDays },
      { id: 'meals', label: 'Meals', icon: Utensils },
      { id: 'achievements', label: 'Quests', icon: Trophy },
      { id: 'settings', label: 'Settings', icon: Settings },
    ];

  return (
    <div className="min-h-screen pb-24 sm:pb-8">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-slate-50/85 dark:bg-slate-950/85 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/80">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🥗</span>
            <span className="font-extrabold tracking-tight text-base">
              MealQuest
            </span>
          </div>

          <nav className="hidden sm:flex items-center gap-1">
            {navItems.map((n) => {
              const Icon = n.icon;
              const active = tab === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => setTab(n.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    active
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {n.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Achievement Unlock Toasts */}
      {unlockedQueue.length > 0 && (
        <div className="fixed top-16 right-4 z-50 space-y-2 max-w-xs w-full">
          {unlockedQueue.map((ach) => (
            <div
              key={ach.id}
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xl border border-emerald-500/40 animate-bounce"
            >
              <span className="text-2xl">{ach.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 dark:text-emerald-600">
                  Achievement Unlocked!
                </div>
                <div className="font-bold text-sm truncate">{ach.title}</div>
                <div className="text-xs opacity-80">+{ach.xpReward} XP</div>
              </div>
              <button
                onClick={() => dismissUnlockedToast(ach.id)}
                className="p-1 rounded-full hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 pt-4">
        {tab === 'today' && (
          <TodayView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            resolvedMeals={resolvedMeals}
            goals={state.goals}
            stats={stats}
            onToggleMeal={toggleMealEaten}
            onDeleteMeal={handleDeleteResolvedMeal}
            onOpenQuickAdd={(slot) => setQuickAddSlot(slot)}
            onOpenSchedule={() => setShowScheduleModal(true)}
          />
        )}

        {tab === 'calendar' && (
          <CalendarView
            state={state}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onToggleMeal={toggleMealEaten}
            onDeleteMeal={handleDeleteResolvedMeal}
            onDeleteSeries={deleteSeries}
            onOpenSchedule={() => setShowScheduleModal(true)}
            onOpenQuickAdd={(slot) => setQuickAddSlot(slot)}
          />
        )}

        {tab === 'meals' && (
          <MealsView
            meals={state.meals}
            templates={state.templates}
            onSaveMeal={upsertMeal}
            onDeleteMeal={deleteMeal}
            onSaveTemplate={upsertTemplate}
            onDeleteTemplate={deleteTemplate}
          />
        )}

        {tab === 'achievements' && (
          <AchievementsView
            achievements={state.achievements}
            stats={stats}
            onAddCustom={addCustomAchievement}
            onToggleManual={toggleManualAchievement}
            onDelete={deleteAchievement}
          />
        )}

        {tab === 'settings' && (
          <SettingsView
            state={state}
            syncConfig={syncConfig}
            syncStatus={syncStatus}
            syncError={syncError}
            onUpdateSyncConfig={setSyncConfig}
            onSetSyncStatus={setSyncStatus}
            onSetSyncError={setSyncError}
            onUpdateGoals={updateGoals}
            onSetTheme={setTheme}
            onReplaceState={replaceState}
            onResetState={resetState}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 h-16">
          {navItems.map((n) => {
            const Icon = n.icon;
            const active = tab === n.id;
            return (
              <button
                key={n.id}
                onClick={() => setTab(n.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition ${
                  active
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{n.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      {quickAddSlot && (
        <QuickAddModal
          date={selectedDate}
          initialSlot={quickAddSlot}
          meals={state.meals}
          onClose={() => setQuickAddSlot(null)}
          onAdd={addQuickEntry}
        />
      )}

      {showScheduleModal && (
        <ScheduleModal
          initialDate={selectedDate}
          meals={state.meals}
          templates={state.templates}
          onClose={() => setShowScheduleModal(false)}
          onSave={addSeries}
        />
      )}

      {pendingSeriesDelete && pendingSeriesDelete.seriesId && (
        <SeriesActionModal
          item={pendingSeriesDelete}
          onClose={() => setPendingSeriesDelete(null)}
          onThisDayOnly={() =>
            excludeSeriesDate(
              pendingSeriesDelete.seriesId!,
              pendingSeriesDelete.date
            )
          }
          onEndFuture={() =>
            truncateSeriesAtDate(
              pendingSeriesDelete.seriesId!,
              pendingSeriesDelete.date
            )
          }
          onDeleteEntireSeries={() =>
            deleteSeries(pendingSeriesDelete.seriesId!)
          }
        />
      )}
    </div>
  );
}

export default App;
