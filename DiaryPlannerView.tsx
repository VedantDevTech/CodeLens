import React from 'react';
import { ArrowRight, Bell, RotateCcw } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { BUG_CATEGORY_LABELS } from '../types';
import type { BugCategory, DashboardData, DiaryEntry, StudyPlanData } from '../types';

interface DiaryPlannerViewProps {
  initialSubTab?: 'diary' | 'planner';
  dashboard: DashboardData | null;
  onOpenProblem: (slug: string) => void;
  onDataChanged: () => void;
}

export function DiaryPlannerView({
  initialSubTab = 'diary',
  dashboard,
  onOpenProblem,
  onDataChanged,
}: DiaryPlannerViewProps) {
  const [subTab, setSubTab] = React.useState<'diary' | 'planner'>(initialSubTab);
  const [entries, setEntries] = React.useState<DiaryEntry[]>([]);
  const [plan, setPlan] = React.useState<StudyPlanData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [typeFilter, setTypeFilter] = React.useState<'all' | 'mistake' | 'optimization'>('all');
  const [categoryFilter, setCategoryFilter] = React.useState<'all' | BugCategory>('all');
  const [savingReminder, setSavingReminder] = React.useState(false);
  const [reminderSaved, setReminderSaved] = React.useState(false);

  React.useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const loadAll = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [diaryRes, planRes] = await Promise.all([
        apiFetch<{ entries: DiaryEntry[] }>('/api/diary'),
        apiFetch<StudyPlanData>('/api/planner'),
      ]);
      setEntries(diaryRes.entries);
      setPlan(planRes);
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load diary and study planner.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredEntries = React.useMemo(() => {
    return entries.filter((e) => {
      if (typeFilter !== 'all' && e.entryType !== typeFilter) return false;
      if (categoryFilter !== 'all' && e.bugCategory !== categoryFilter) return false;
      return true;
    });
  }, [entries, typeFilter, categoryFilter]);

  async function toggleShareInReport(entry: DiaryEntry) {
    try {
      await apiFetch(`/api/diary/${encodeURIComponent(entry.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ shareInReport: !entry.shareInReport }),
      });
      setEntries((prev) =>
        prev.map((e) => (e.id === entry.id ? { ...e, shareInReport: !e.shareInReport } : e))
      );
      onDataChanged();
    } catch (err: any) {
      setError(err?.message ?? 'Could not update entry.');
    }
  }

  async function updateReminder(enabled: boolean, time: string) {
    setSavingReminder(true);
    setReminderSaved(false);
    try {
      await apiFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({ remindersEnabled: enabled, reminderTime: time }),
      });
      setPlan((prev) => (prev ? { ...prev, remindersEnabled: enabled, reminderTime: time } : prev));
      setReminderSaved(true);
      onDataChanged();
    } catch (err: any) {
      setError(err?.message ?? 'Could not save reminder settings.');
    } finally {
      setSavingReminder(false);
    }
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Mistake Diary & Personal Planner
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track root causes separately from optimization opportunities, and revisit weaknesses with fresh questions before marking them improved.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg text-xs font-medium">
          <button
            type="button"
            onClick={() => setSubTab('diary')}
            className={`px-3.5 py-2 rounded-md whitespace-nowrap transition-colors ${
              subTab === 'diary' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mistake Diary ({entries.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('planner')}
            className={`px-3.5 py-2 rounded-md whitespace-nowrap transition-colors ${
              subTab === 'planner' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Daily & Weekly Planner
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          {error}
        </div>
      )}

      {subTab === 'diary' ? (
        <div className="space-y-4">
          {/* Diary Filters */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All entries' },
                  { id: 'mistake', label: 'Mistakes (bugs)' },
                  { id: 'optimization', label: 'Optimization notes' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTypeFilter(t.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    typeFilter === t.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`px-2.5 py-1 text-xs rounded-md ${
                  categoryFilter === 'all'
                    ? 'bg-slate-900 text-white font-medium'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All categories
              </button>
              {(Object.entries(BUG_CATEGORY_LABELS) as Array<[BugCategory, string]>).map(([cat, label]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 text-xs rounded-md ${
                    categoryFilter === cat
                      ? 'bg-slate-900 text-white font-medium'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="h-40 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ) : filteredEntries.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
              <h2 className="text-base font-semibold text-slate-900">No diary entries match this filter</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                After submitting a problem, save a Mistake Diary reflection to record the triggering input, bug category, and eventual fix. CodeLens will choose a targeted follow-up problem automatically.
              </p>
              <button
                type="button"
                onClick={() => onOpenProblem('second-distinct-maximum')}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
              >
                Try Second Distinct Maximum
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-800">
                          {entry.entryType === 'mistake' ? 'Mistake' : 'Optimization opportunity'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{BUG_CATEGORY_LABELS[entry.bugCategory] ?? entry.bugCategory}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            entry.status === 'improved'
                              ? 'text-emerald-700 font-semibold'
                              : 'text-amber-700 font-semibold'
                          }
                        >
                          {entry.status === 'improved'
                            ? 'Verified improved via fresh follow-up'
                            : 'Open — awaiting fresh follow-up solve'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{new Date(entry.createdAt).toLocaleString()}</span>
                      </div>
                      <h2 className="text-base font-bold text-slate-900 mt-1">
                        {entry.problemTitle}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProblem(entry.problemSlug)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Retry independently
                      </button>

                      {entry.followupProblemSlug && (
                        <button
                          type="button"
                          onClick={() => onOpenProblem(entry.followupProblemSlug!)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap"
                        >
                          Practise related: {entry.followupProblemTitle}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <dt className="text-slate-500 font-medium">Triggering input</dt>
                      <dd className="font-mono text-slate-900 mt-0.5">
                        {entry.triggeringInput || 'Not specified'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 font-medium">Observed behavior</dt>
                      <dd className="text-slate-800 mt-0.5">{entry.observedBehavior || 'Not specified'}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 font-medium">Explanation</dt>
                      <dd className="text-slate-700 mt-0.5">{entry.explanation || 'Not specified'}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 font-medium">Eventual fix</dt>
                      <dd className="text-slate-800 mt-0.5">{entry.eventualFix || 'Not recorded yet'}</dd>
                    </div>
                    {entry.hintUsed && (
                      <div className="md:col-span-2">
                        <dt className="text-slate-500 font-medium">Hint used</dt>
                        <dd className="text-slate-600 mt-0.5">{entry.hintUsed}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Linked submission: <span className="font-mono">{entry.submissionId ?? 'Manual note'}</span>
                    </span>
                    <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={entry.shareInReport}
                        onChange={() => toggleShareInReport(entry)}
                        className="rounded border-slate-300 text-indigo-600"
                      />
                      <span>Opt-in for Recruiter Report (private by default)</span>
                    </label>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* DAILY & WEEKLY PLANNER */
        <div className="space-y-6">
          {plan && (
            <>
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-slate-900">
                    7-Day Plan for {plan.goal}
                  </h2>
                  <p className="text-xs text-slate-600">
                    Calibrated for {plan.level} level · {plan.dailyMinutes} minutes/day · Weekly target {plan.weeklyGoal} solves ·{' '}
                    {plan.openWeaknessCount} open weakness(es) prioritized for revisit.
                  </p>
                </div>

                {/* Opt-in Practice Reminder Control */}
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <label className="inline-flex items-center gap-2 text-slate-700 font-medium cursor-pointer">
                    <Bell className="w-4 h-4 text-indigo-600" />
                    <input
                      type="checkbox"
                      checked={plan.remindersEnabled}
                      disabled={savingReminder}
                      onChange={(e) => updateReminder(e.target.checked, plan.reminderTime)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    <span>Opt-in daily practice reminder</span>
                  </label>
                  <input
                    type="time"
                    value={plan.reminderTime}
                    disabled={!plan.remindersEnabled || savingReminder}
                    onChange={(e) => updateReminder(plan.remindersEnabled, e.target.value)}
                    aria-label="Practice reminder time"
                    className="px-2 py-1 border border-slate-300 rounded-md font-mono text-xs disabled:opacity-45"
                  />
                  {reminderSaved && <span className="text-teal-700 font-medium">Saved</span>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {plan.days.map((day) => (
                  <section
                    key={day.dayLabel}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-baseline justify-between pb-3 border-b border-slate-100">
                        <h3 className="text-sm font-bold text-slate-900">{day.dayLabel}</h3>
                        <span className="text-xs font-mono text-slate-500 tabular-nums">
                          ~{day.totalMinutes} min
                        </span>
                      </div>

                      {day.items.length === 0 ? (
                        <p className="text-xs text-slate-500 pt-3">
                          All scheduled items completed. Pick any advanced challenge from the Practice Library.
                        </p>
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {day.items.map((item) => (
                            <div key={item.slug} className="py-3 space-y-1">
                              <div className="flex items-baseline justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => onOpenProblem(item.slug)}
                                  className="text-sm font-semibold text-slate-900 hover:text-indigo-700 text-left"
                                >
                                  {item.title}
                                </button>
                                <span className="text-xs font-mono text-slate-500 shrink-0 tabular-nums">
                                  {item.estimatedMinutes}m
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500">
                                <span className="font-semibold text-teal-700">{item.focusTag}</span> · {item.difficulty} · {item.topic}
                              </div>
                              <p className="text-xs text-slate-600 leading-relaxed">
                                {item.selectionReason}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>
                ))}
              </div>

              {dashboard && (
                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
                  <div>
                    <span className="font-semibold text-slate-900">Current streak:</span>{' '}
                    <span className="font-mono tabular-nums">{dashboard.habits.currentStreak} day(s)</span> ·{' '}
                    <span className="font-semibold text-slate-900">Longest:</span>{' '}
                    <span className="font-mono tabular-nums">{dashboard.habits.longestStreak} day(s)</span> ·{' '}
                    <span className="font-semibold text-slate-900">This week:</span>{' '}
                    <span className="font-mono tabular-nums">
                      {dashboard.habits.weeklySolvedCount}/{dashboard.habits.weeklyGoal} solves
                    </span>
                  </div>
                  <div>
                    Earned badges: {dashboard.habits.badges.length > 0 ? dashboard.habits.badges.map((b) => b.label).join(', ') : 'None yet'}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
