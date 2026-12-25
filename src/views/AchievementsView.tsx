import { useState } from 'react';
import { CheckCircle2, Flame, Plus, Trash2, Trophy, X } from 'lucide-react';
import type { Achievement, AchievementRuleType } from '../types';
import {
  getAchievementProgress,
  type GamificationStats,
} from '../utils/gamification';

interface AchievementsViewProps {
  achievements: Achievement[];
  stats: GamificationStats;
  onAddCustom: (ach: Omit<Achievement, 'id' | 'isCustom'>) => void;
  onToggleManual: (id: string) => void;
  onDelete: (id: string) => void;
}

export function AchievementsView({
  achievements,
  stats,
  onAddCustom,
  onToggleManual,
  onDelete,
}: AchievementsViewProps) {
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('🌟');
  const [xpReward, setXpReward] = useState(100);
  const [ruleType, setRuleType] = useState<AchievementRuleType>('streak_days');
  const [target, setTarget] = useState(14);

  const unlockedCount = achievements.filter((a) => Boolean(a.unlockedAt)).length;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddCustom({
      title: title.trim(),
      description: description.trim() || 'Custom personal milestone',
      icon: icon || '🌟',
      xpReward: Math.max(10, xpReward),
      rule: {
        type: ruleType,
        target: ruleType === 'manual' ? 1 : Math.max(1, target),
      },
    });
    setTitle('');
    setDescription('');
    setShowModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Minimal Level & XP Card */}
      <div className="rounded-2xl bg-zinc-900 dark:bg-zinc-900 text-white p-5 border border-zinc-800">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              Level {stats.levelInfo.level} · {stats.levelInfo.title}
            </div>
            <div className="text-3xl font-semibold tracking-tight tabular-nums mt-1">
              {stats.totalXp} <span className="text-base text-zinc-400 font-normal">XP</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center">
            <Trophy className="w-5 h-5 text-emerald-400" />
          </div>
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-[11px] text-zinc-400 mb-1.5 tabular-nums">
            <span>Next level</span>
            <span>
              {stats.levelInfo.totalXp} / {stats.levelInfo.nextLevelXp} XP
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${stats.levelInfo.progressPct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-zinc-800 text-center">
          <div>
            <div className="text-base font-semibold tabular-nums flex items-center justify-center gap-1">
              <Flame className="w-4 h-4 text-amber-400" />
              {stats.currentStreak}
            </div>
            <div className="text-[11px] text-zinc-400">Streak</div>
          </div>
          <div>
            <div className="text-base font-semibold tabular-nums">
              {stats.totalMealsEaten}
            </div>
            <div className="text-[11px] text-zinc-400">Meals</div>
          </div>
          <div>
            <div className="text-base font-semibold tabular-nums">
              {unlockedCount}/{achievements.length}
            </div>
            <div className="text-[11px] text-zinc-400">Unlocked</div>
          </div>
        </div>
      </div>

      {/* Achievements Header */}
      <div className="flex items-center justify-between px-1">
        <h2 className="font-semibold text-sm tracking-tight">Achievements</h2>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:opacity-90 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          New Quest
        </button>
      </div>

      {/* Achievement List */}
      <div className="space-y-2">
        {achievements.map((ach) => {
          const unlocked = Boolean(ach.unlockedAt);
          const progress = getAchievementProgress(ach, stats);
          return (
            <div
              key={ach.id}
              className={`p-3.5 rounded-2xl border transition ${
                unlocked
                  ? 'bg-white dark:bg-zinc-900/90 border-emerald-500/40'
                  : 'bg-white/60 dark:bg-zinc-900/40 border-zinc-200/80 dark:border-zinc-800/80'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${
                    unlocked
                      ? 'bg-emerald-500/10'
                      : 'bg-zinc-100 dark:bg-zinc-800 grayscale opacity-50'
                  }`}
                >
                  {ach.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm truncate">
                      {ach.title}
                    </span>
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 tabular-nums flex-shrink-0">
                      +{ach.xpReward} XP
                    </span>
                  </div>

                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {ach.description}
                  </p>

                  {ach.rule.type === 'manual' ? (
                    <div className="mt-2.5 flex items-center justify-between">
                      <button
                        onClick={() => onToggleManual(ach.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition ${
                          unlocked
                            ? 'bg-emerald-500 text-white'
                            : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-500 hover:text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {unlocked ? 'Completed' : 'Mark Complete'}
                      </button>
                      {ach.isCustom && (
                        <button
                          onClick={() => onDelete(ach.id)}
                          className="p-1 text-zinc-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2.5">
                      <div className="flex justify-between text-[11px] text-zinc-400 mb-1 tabular-nums">
                        <span>
                          {unlocked
                            ? 'Unlocked'
                            : `${progress.current} / ${progress.target}`}
                        </span>
                        <div className="flex items-center gap-2">
                          <span>{progress.pct}%</span>
                          {ach.isCustom && (
                            <button
                              onClick={() => onDelete(ach.id)}
                              className="text-zinc-400 hover:text-rose-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="h-1 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            unlocked ? 'bg-emerald-500' : 'bg-zinc-400 dark:bg-zinc-600'
                          }`}
                          style={{ width: `${progress.pct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Custom Achievement Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 shadow-xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">New Custom Quest</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                maxLength={4}
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-12 text-center rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 py-2 text-lg"
              />
              <input
                type="text"
                required
                placeholder="Quest title (e.g., 14-Day Streak)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm"
              />
            </div>

            <input
              type="text"
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm"
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-zinc-500 mb-1">
                  Tracking Rule
                </label>
                <select
                  value={ruleType}
                  onChange={(e) =>
                    setRuleType(e.target.value as AchievementRuleType)
                  }
                  className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm"
                >
                  <option value="streak_days">Streak Days</option>
                  <option value="meals_eaten">Total Meals Eaten</option>
                  <option value="protein_goal_days">Protein Goal Days</option>
                  <option value="calorie_goal_days">Calorie Goal Days</option>
                  <option value="water_goal_days">Water Goal Days</option>
                  <option value="manual">Manual Check-off</option>
                </select>
              </div>
              {ruleType !== 'manual' && (
                <div>
                  <label className="block text-xs text-zinc-500 mb-1">
                    Target
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={target}
                    onChange={(e) => setTarget(Number(e.target.value))}
                    className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1">
                XP Reward
              </label>
              <input
                type="number"
                min="10"
                step="10"
                value={xpReward}
                onChange={(e) => setXpReward(Number(e.target.value))}
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-medium text-sm transition"
            >
              Create Quest
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
