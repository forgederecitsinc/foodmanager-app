import { useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Settings,
  ShoppingBag,
  Trophy,
  Utensils,
  X,
} from 'lucide-react';
import {
  MealDetailModal,
  type MealDetailData,
} from './components/MealDetailModal';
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
import { GroceryView } from './views/GroceryView';
import { MealsView } from './views/MealsView';
import { SettingsView } from './views/SettingsView';
import { TodayView } from './views/TodayView';

type Tab =
  | 'today'
  | 'calendar'
  | 'meals'
  | 'grocery'
  | 'achievements'
  | 'settings';

export function App() {
  const {
    state,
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
  } = useAppState();

  const [tab, setTab] = useState<Tab>('today');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayKey());
  const [quickAddSlot, setQuickAddSlot] = useState<MealSlot | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [inspectingMeal, setInspectingMeal] =
    useState<MealDetailData | null>(null);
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
    } else if (item.seriesId === 'auto-weekly') {
      excludeAutoKey(item.key);
    } else if (item.source === 'series' && item.seriesId) {
      setPendingSeriesDelete(item);
    }
  };

  const handleInspectResolvedMeal = (item: ResolvedDayMeal) => {
    const libraryMeal = item.mealId
      ? state.meals.find((m) => m.id === item.mealId)
      : undefined;
    setInspectingMeal({
      name: item.name,
      emoji: item.emoji,
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
      servings: item.servings,
      notes: libraryMeal?.notes,
      instructions: libraryMeal?.instructions,
    });
  };

  const navItems: Array<{ id: Tab; label: string; icon: typeof CheckCircle2 }> =
    [
      { id: 'today', label: 'Today', icon: CheckCircle2 },
      { id: 'calendar', label: 'Calendar', icon: CalendarDays },
      { id: 'meals', label: 'Meals', icon: Utensils },
      { id: 'grocery', label: 'Grocery', icon: ShoppingBag },
      { id: 'achievements', label: 'Quests', icon: Trophy },
      { id: 'settings', label: 'Settings', icon: Settings },
    ];

  return (
    <div className="min-h-screen pb-24 sm:pb-12">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-[#FAFAFA]/80 dark:bg-[#09090B]/80 backdrop-blur-xl border-b border-zinc-200/70 dark:border-zinc-800/70">
        <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-semibold tracking-tight text-sm">
              MealQuest
            </span>
          </div>

          <nav className="hidden sm:flex items-center gap-0.5 p-1 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800">
            {navItems.map((n) => {
              const Icon = n.icon;
              const active = tab === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => setTab(n.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition ${
                    active
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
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
      <main className="max-w-xl mx-auto px-4 pt-5">
        {tab === 'today' && (
          <TodayView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            resolvedMeals={resolvedMeals}
            goals={state.goals}
            waterCount={state.waterByDate?.[selectedDate] ?? 0}
            onChangeWater={(glasses) => setWaterForDate(selectedDate, glasses)}
            stats={stats}
            onToggleMeal={toggleMealEaten}
            onDeleteMeal={handleDeleteResolvedMeal}
            onInspectMeal={handleInspectResolvedMeal}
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
            onInspectMeal={handleInspectResolvedMeal}
            onDeleteSeries={deleteSeries}
            onToggleAutoRotation={toggleAutoWeeklyRotation}
            onOpenSchedule={() => setShowScheduleModal(true)}
            onOpenQuickAdd={(slot) => setQuickAddSlot(slot)}
          />
        )}

        {tab === 'meals' && (
          <MealsView
            meals={state.meals}
            onSaveMeal={upsertMeal}
            onDeleteMeal={deleteMeal}
          />
        )}

        {tab === 'grocery' && (
          <GroceryView
            state={state}
            onToggleItem={toggleGroceryItem}
            onAddExtra={addExtraGroceryItem}
            onToggleExtra={toggleExtraGroceryItem}
            onDeleteExtra={deleteExtraGroceryItem}
            onClearChecked={clearCheckedGrocery}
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
            onUpdateGoals={updateGoals}
            onSetTheme={setTheme}
            onReplaceState={replaceState}
            onResetState={resetState}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/85 dark:bg-zinc-950/85 backdrop-blur-xl border-t border-zinc-200/80 dark:border-zinc-800/80 px-1 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-6 h-15">
          {navItems.map((n) => {
            const Icon = n.icon;
            const active = tab === n.id;
            return (
              <button
                key={n.id}
                onClick={() => setTab(n.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition ${
                  active
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-zinc-400 dark:text-zinc-500'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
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
      {inspectingMeal && (
        <MealDetailModal
          meal={inspectingMeal}
          onClose={() => setInspectingMeal(null)}
        />
      )}
    </div>
  );
}

export default App;
