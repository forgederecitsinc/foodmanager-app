import { useState } from 'react';
import { CheckCircle2, Flame, Plus, Sparkles, Trash2, Trophy, X } from 'lucide-react';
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
      {/* Level & XP Hero Card */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-white p-5 shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
              Level {stats.levelInfo.level} • {stats.levelInfo.title}
            </div>
            <div className="text-3xl font-extrabold mt-0.5">
              {stats.totalXp} XP
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
            <Trophy className="w-6 h-6 text-white" />
          </div>
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-xs text-emerald-50 mb-1">
            <span>Progress to Lv.{stats.levelInfo.level + 1}</span>
            <span>
              {stats.levelInfo.totalXp} / {stats.levelInfo.nextLevelXp} XP
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-black/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{ width: `${stats.levelInfo.progressPct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/20 text-center">
          <div>
            <div className="text-lg font-bold flex items-center justify-center gap-1">
              <Flame className="w-4 h-4 text-amber-300 fill-amber-300" />
              {stats.currentStreak}
            </div>
            <div className="text-[11px] text-emerald-100">Day Streak</div>
          </div>
          <div>
            <div className="text-lg font-bold">{stats.totalMealsEaten}</div>
            <div className="text-[11px] text-emerald-100">Meals Eaten</div>
          </div>
          <div>
            <div className="text-lg font-bold">
              {unlockedCount}/{achievements.length}
            </div>
            <div className="text-[11px] text-emerald-100">Badges</div>
          </div>
        </div>
      </div>

      {/* Achievements Header */}
      <div className="flex items-center justify-between px-1">
        <h2 className="font-bold text-base">Achievements</h2>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold shadow-xs transition"
        >
          <Plus className="w-3.5 h-3.5" />
          Set Achievement
        </button>
      </div>

      {/* Achievement List */}
      <div className="space-y-2.5">
        {achievements.map((ach) => {
          const unlocked = Boolean(ach.unlockedAt);
          const progress = getAchievementProgress(ach, stats);
          return (
            <div
              key={ach.id}
              className={`p-4 rounded-3xl border transition ${
                unlocked
                  ? 'bg-white dark:bg-slate-900 border-emerald-300/80 dark:border-emerald-800 shadow-xs'
                  : 'bg-white/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 ${
                    unlocked
                      ? 'bg-emerald-100 dark:bg-emerald-950/60'
                      : 'bg-slate-100 dark:bg-slate-800 grayscale opacity-60'
                  }`}
                >
                  {ach.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-bold text-sm truncate">
                        {ach.title}
                      </span>
                      {ach.isCustom && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 font-semibold">
                          Custom
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 flex-shrink-0">
                      <Sparkles className="w-3 h-3" />+{ach.xpReward} XP
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {ach.description}
                  </p>

                  {ach.rule.type === 'manual' ? (
                    <div className="mt-2.5 flex items-center justify-between">
                      <button
                        onClick={() => onToggleManual(ach.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition ${
                          unlocked
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500 hover:text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {unlocked ? 'Completed!' : 'Mark Complete'}
                      </button>
                      {ach.isCustom && (
                        <button
                          onClick={() => onDelete(ach.id)}
                          className="p-1 text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2.5">
                      <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                        <span>
                          {unlocked
                            ? 'Unlocked!'
                            : `${progress.current} / ${progress.target}`}
                        </span>
                        <div className="flex items-center gap-2">
                          <span>{progress.pct}%</span>
                          {ach.isCustom && (
                            <button
                              onClick={() => onDelete(ach.id)}
                              className="text-slate-400 hover:text-rose-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            unlocked ? 'bg-emerald-500' : 'bg-amber-400'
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
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Set Custom Achievement</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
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
                className="w-14 text-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-2 text-lg"
              />
              <input
                type="text"
                required
                placeholder="Achievement title (e.g., 14-Day Streak)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>

            <input
              type="text"
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Tracking Rule
                </label>
                <select
                  value={ruleType}
                  onChange={(e) =>
                    setRuleType(e.target.value as AchievementRuleType)
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                >
                  <option value="streak_days">Streak Days</option>
                  <option value="meals_eaten">Total Meals Eaten</option>
                  <option value="protein_goal_days">Protein Goal Days</option>
                  <option value="calorie_goal_days">Calorie Goal Days</option>
                  <option value="manual">Manual Check-off</option>
                </select>
              </div>
              {ruleType !== 'manual' && (
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Target Value
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={target}
                    onChange={(e) => setTarget(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs text-slate-500 mb-1">
                XP Reward
              </label>
              <input
                type="number"
                min="10"
                step="10"
                value={xpReward}
                onChange={(e) => setXpReward(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm transition"
            >
              Create Achievement
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
