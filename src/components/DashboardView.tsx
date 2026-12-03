import React from 'react';
import {
  ArrowRight,
  ChevronRight,
  Play,
  RotateCcw,
  SlidersHorizontal,
  UserCheck,
  X,
} from 'lucide-react';
import { BUG_CATEGORY_LABELS, LANGUAGE_LABELS } from '../types';
import type { DashboardData, ProblemRef } from '../types';

interface DashboardViewProps {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
  onOpenProblem: (slug: string, options?: { language?: string; loadDemoBuggy?: boolean }) => void;
  onNavigate: (tab: 'library' | 'diary' | 'contests' | 'report', sub?: string) => void;
  onSaveOnboarding: (payload: {
    goal: string;
    preferredLanguage: string;
    level: string;
    dailyMinutes: number;
    weeklyGoal: number;
    onboardingCompleted: boolean;
  }) => Promise<void>;
  onOpenAuthModal: () => void;
  onLogout: () => void;
}

type DrilldownKey =
  | 'solved'
  | 'attempted'
  | 'awaitingRevision'
  | 'independent'
  | 'hintAssisted'
  | 'solutionsRevealed';

const DRILLDOWN_TITLES: Record<DrilldownKey, string> = {
  solved: 'Unique problems solved',
  attempted: 'Attempted problems (in progress)',
  awaitingRevision: 'Problems awaiting independent revision',
  independent: 'Independent solves (zero hints)',
  hintAssisted: 'Hint-assisted solves',
  solutionsRevealed: 'Problems with solution revealed',
};

export function DashboardView({
  data,
  loading,
  error,
  onOpenProblem,
  onNavigate,
  onSaveOnboarding,
  onOpenAuthModal,
  onLogout,
}: DashboardViewProps) {
  const [drilldown, setDrilldown] = React.useState<DrilldownKey | null>(null);
  const [showGoalEditor, setShowGoalEditor] = React.useState(false);
  const [showDemoComparison, setShowDemoComparison] = React.useState(false);
  const [savingGoals, setSavingGoals] = React.useState(false);

  const [goal, setGoal] = React.useState('Coding Interview Prep');
  const [preferredLanguage, setPreferredLanguage] = React.useState('javascript');
  const [level, setLevel] = React.useState('Intermediate');
  const [dailyMinutes, setDailyMinutes] = React.useState(30);
  const [weeklyGoal, setWeeklyGoal] = React.useState(5);

  React.useEffect(() => {
    if (data?.user) {
      setGoal(data.user.goal);
      setPreferredLanguage(data.user.preferredLanguage);
      setLevel(data.user.level);
      setDailyMinutes(data.user.dailyMinutes);
      setWeeklyGoal(data.user.weeklyGoal);
    }
  }, [data?.user]);

  if (loading && !data) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="h-44 bg-white border border-slate-200 rounded-xl animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-red-200 rounded-xl p-6 text-red-700">
          <h2 className="text-base font-semibold">Could not load CodeLens dashboard</h2>
          <p className="text-sm mt-1">{error ?? 'Unexpected empty response from server.'}</p>
        </div>
      </div>
    );
  }

  const { user, recommendation, continueDraft, counts, buckets, difficulty, distinctMetrics, skills, habits, contestsSummary, demoReferenceData } = data;
  const needsOnboarding = !user.onboardingCompleted && counts.totalSubmissions === 0;

  async function handleGoalSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavingGoals(true);
    try {
      await onSaveOnboarding({
        goal,
        preferredLanguage,
        level,
        dailyMinutes,
        weeklyGoal,
        onboardingCompleted: true,
      });
      setShowGoalEditor(false);
    } finally {
      setSavingGoals(false);
    }
  }

  const drilldownItems: ProblemRef[] = drilldown ? buckets[drilldown] : [];

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Workspace context bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Student Dashboard
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
            <span>{user.isGuest ? 'Guest Workspace (Saved to server)' : `${user.displayName} (@${user.handle})`}</span>
            <span aria-hidden="true">·</span>
            <span>Goal: {user.goal}</span>
            <span aria-hidden="true">·</span>
            <span>{user.level}</span>
            <span aria-hidden="true">·</span>
            <span>{user.dailyMinutes} min/day</span>
            <span aria-hidden="true">·</span>
            <span className="text-teal-700 font-medium">Real attempts only (demo data separated)</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowGoalEditor((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Study preferences
          </button>
          {user.isGuest ? (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Sign in / Create account
            </button>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              Switch to Guest
            </button>
          )}
        </div>
      </div>

      {/* Onboarding / Study Preferences Form (shown inline for new users or on toggle) */}
      {(needsOnboarding || showGoalEditor) && (
        <section
          aria-label="Study goal setup"
          className="bg-white border border-slate-200 rounded-xl p-6"
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {needsOnboarding ? 'Set your starting study plan' : 'Update study preferences'}
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                CodeLens uses your goal, preferred language, level, and available minutes to pick your daily recommendation and weekly planner.
              </p>
            </div>
            {showGoalEditor && (
              <button
                type="button"
                onClick={() => setShowGoalEditor(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded"
                aria-label="Close study preferences"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <form onSubmit={handleGoalSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Primary goal</span>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-indigo-600"
              >
                <option value="Coding Interview Prep">Coding Interview Prep</option>
                <option value="Competitive Programming & Olympiads">Competitive Programming & Olympiads</option>
                <option value="Programming Fundamentals">Programming Fundamentals</option>
                <option value="SQL & Database Mastery">SQL & Database Mastery</option>
                <option value="Web Development Practice">Web Development Practice</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Preferred language</span>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-indigo-600"
              >
                <option value="javascript">JavaScript (Runnable)</option>
                <option value="typescript">TypeScript (Runnable)</option>
                <option value="python">Python (Draft + Coach)</option>
                <option value="cpp">C++ (Draft + Coach)</option>
                <option value="java">Java (Draft + Coach)</option>
                <option value="sql">SQL (Runnable)</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Current level</span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-indigo-600"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Daily minutes</span>
              <select
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-indigo-600"
              >
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
                <option value={90}>90 minutes</option>
              </select>
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={savingGoals}
                className="w-full px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
              >
                {savingGoals ? 'Saving...' : 'Save plan'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* DOMINANT FOCAL ANCHOR: "What should I solve today, and why?" + Continue where you left off */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-indigo-700">
                {recommendation.triggerType === 'mistake_followup'
                  ? 'Follow-up from your Mistake Diary'
                  : 'What to solve today'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{recommendation.category}</span>
              <span aria-hidden="true">·</span>
              <span>{recommendation.topic}</span>
              <span aria-hidden="true">·</span>
              <span>{recommendation.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">~{recommendation.estimatedMinutes} min</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-3">
              {recommendation.title}
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mt-3 max-w-2xl">
              {recommendation.reason}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-6 pt-5 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onOpenProblem(recommendation.problemSlug)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              Start practice
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenProblem('second-distinct-maximum', {
                  language: 'javascript',
                  loadDemoBuggy: true,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors whitespace-nowrap"
            >
              Run interactive demo (Second Distinct Maximum)
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Companion Card: Continue where you left off + Distinct Contest/Assessment Metrics */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Continue where you left off</h3>
            {continueDraft ? (
              <div className="mt-3">
                <p className="text-base font-semibold text-slate-900">{continueDraft.problemTitle}</p>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                  <span>{LANGUAGE_LABELS[continueDraft.language as keyof typeof LANGUAGE_LABELS] ?? continueDraft.language}</span>
                  <span aria-hidden="true">·</span>
                  <span>Saved {new Date(continueDraft.updatedAt).toLocaleString()}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenProblem(continueDraft.problemSlug, { language: continueDraft.language })
                  }
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restore draft & language
                </button>
              </div>
            ) : (
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                No saved drafts yet. Once you edit code in any of the 42 problems, your latest draft and language will be restored here automatically.
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500 mb-3">
              Distinct Performance Metrics
            </h3>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Practice points</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {distinctMetrics.practicePoints} pts
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Contest rating</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {distinctMetrics.contestRating ?? 'Unrated'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Best contest rank</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {distinctMetrics.contestRank ? `#${distinctMetrics.contestRank}` : 'No ranked rounds'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Assessment score</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                  {distinctMetrics.assessmentScore !== null ? `${distinctMetrics.assessmentScore}%` : 'Not taken'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* CLICKABLE KPI STRIP — every stat opens the real problems behind that count */}
      <section aria-label="Clickable practice statistics">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Practice Progress (click any metric to inspect the problems)
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {counts.totalSubmissions} total real submission(s)
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {(
            [
              { key: 'solved', label: 'Unique solved', value: `${counts.uniqueSolved} / ${counts.totalProblems}`, tone: 'text-emerald-700' },
              { key: 'attempted', label: 'Attempted', value: String(counts.attempted), tone: 'text-slate-900' },
              { key: 'awaitingRevision', label: 'Awaiting revision', value: String(counts.awaitingRevision), tone: 'text-amber-700' },
              { key: 'independent', label: 'Independent solves', value: String(counts.independentSolves), tone: 'text-teal-700' },
              { key: 'hintAssisted', label: 'Hint-assisted solves', value: String(counts.hintAssistedSolves), tone: 'text-indigo-700' },
              { key: 'solutionsRevealed', label: 'Solutions revealed', value: String(counts.solutionsRevealed), tone: 'text-slate-700' },
            ] as const
          ).map((stat) => (
            <button
              key={stat.key}
              type="button"
              onClick={() => setDrilldown(stat.key)}
              className={`text-left bg-white border rounded-xl p-4 transition-colors hover:border-indigo-400 focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                drilldown === stat.key ? 'border-indigo-600 ring-1 ring-indigo-600' : 'border-slate-200'
              }`}
            >
              <div className="text-xs text-slate-500 flex items-center justify-between">
                <span>{stat.label}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <div className={`text-2xl font-bold font-mono tabular-nums mt-1.5 ${stat.tone}`}>
                {stat.value}
              </div>
            </button>
          ))}
        </div>

        {/* Drill-down Panel */}
        {drilldown && (
          <div className="mt-4 bg-white border border-indigo-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {DRILLDOWN_TITLES[drilldown]} ({drilldownItems.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Showing unique problems recorded from your actual workspace activity.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrilldown(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded"
                aria-label="Close problem list"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {drilldownItems.length === 0 ? (
              <p className="text-sm text-slate-500 py-2">
                No problems in this category yet. Open the Practice Library or start today’s recommended problem to record real progress.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {drilldownItems.map((p) => (
                  <div key={p.slug} className="py-2.5 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-sm font-medium text-slate-900">{p.title}</span>
                      <div className="text-xs text-slate-500">
                        {p.category} · {p.topic} · {p.difficulty}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenProblem(p.slug)}
                      className="px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 rounded-md whitespace-nowrap"
                    >
                      Open problem
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* MIDDLE ROW: Difficulty & Category Skill Breakdown + Insights (Strong, Recurring Mistakes, Improvements) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Difficulty & Topic Coverage</h2>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="text-xs font-medium text-indigo-700 hover:underline"
            >
              Browse all 42 problems
            </button>
          </div>

          {/* Easy / Medium / Hard bars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-5 border-b border-slate-100">
            {(['Easy', 'Medium', 'Hard'] as const).map((tier) => {
              const s = difficulty[tier];
              const pct = Math.round((s.solved / Math.max(1, s.total)) * 100);
              const barColor =
                tier === 'Easy' ? 'bg-teal-600' : tier === 'Medium' ? 'bg-indigo-600' : 'bg-slate-800';
              return (
                <div key={tier}>
                  <div className="flex items-baseline justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-700">{tier}</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {s.solved} / {s.total}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full ${barColor} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 8 Category Skill Bars */}
          <div className="space-y-3">
            {skills.categoryBreakdown.map((cat) => (
              <div key={cat.category}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-700 font-medium truncate pr-4">{cat.category}</span>
                  <span className="font-mono tabular-nums text-slate-500 shrink-0">
                    {cat.solved}/{cat.total} ({cat.percent}%)
                  </span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all"
                    style={{ width: `${cat.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Learning Signals: Strong Topics, Recurring Mistakes, Recent Improvements, Recommended Topics */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Diagnostic Signals</h2>
            <button
              type="button"
              onClick={() => onNavigate('diary')}
              className="text-xs font-medium text-indigo-700 hover:underline"
            >
              Open Mistake Diary
            </button>
          </div>

          <div className="space-y-4 divide-y divide-slate-100">
            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-1.5">Strong topics</h3>
              {skills.strongTopics.length === 0 ? (
                <p className="text-sm text-slate-500">Solve your first problem to identify your strongest categories.</p>
              ) : (
                <ul className="space-y-1 text-sm text-slate-800">
                  {skills.strongTopics.map((t) => (
                    <li key={t.category} className="flex justify-between">
                      <span>{t.category}</span>
                      <span className="font-mono tabular-nums text-teal-700">{t.solved}/{t.total}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-4">
              <h3 className="text-xs font-semibold text-slate-500 mb-1.5">Recurring mistakes</h3>
              {skills.recurringMistakes.length === 0 ? (
                <p className="text-sm text-slate-500">No mistakes logged yet. Save post-submission reflections to track recurring bug patterns.</p>
              ) : (
                <ul className="space-y-1 text-sm text-slate-800">
                  {skills.recurringMistakes.map((m) => (
                    <li key={m.category} className="flex justify-between">
                      <span>{BUG_CATEGORY_LABELS[m.category as keyof typeof BUG_CATEGORY_LABELS] ?? m.category}</span>
                      <span className="font-mono tabular-nums text-amber-700">{m.count} entry(s)</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-4">
              <h3 className="text-xs font-semibold text-slate-500 mb-1.5">Recent improvements</h3>
              {skills.recentImprovements.length === 0 ? (
                <p className="text-sm text-slate-500">Improvements appear here once you pass tests or resolve a revisited mistake.</p>
              ) : (
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                  {skills.recentImprovements.map((imp, idx) => (
                    <li key={idx}>{imp}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-4">
              <h3 className="text-xs font-semibold text-slate-500 mb-1.5">Recommended next topics</h3>
              <div className="text-sm text-slate-700">
                {skills.recommendedTopics.map((t) => t.category).join(' · ')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM ROW: Streak, Calendar & Badges + Contests, Olympiads & Separated Demo Data */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Consistency & Practice Calendar</h2>
            <button
              type="button"
              onClick={() => onNavigate('diary', 'planner')}
              className="text-xs font-medium text-indigo-700 hover:underline"
            >
              View Weekly Planner
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="text-xs text-slate-500">Current streak</div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                {habits.currentStreak} day{habits.currentStreak === 1 ? '' : 's'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Longest streak</div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                {habits.longestStreak} day{habits.longestStreak === 1 ? '' : 's'}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Weekly goal</div>
              <div className="text-xl font-bold font-mono tabular-nums text-indigo-700 mt-0.5">
                {habits.weeklySolvedCount} / {habits.weeklyGoal}
              </div>
            </div>
          </div>

          {/* 56-day Practice Calendar Grid */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span>Last 8 weeks of real submissions</span>
              <span>Less — More</span>
            </div>
            <div className="grid grid-cols-14 gap-1.5" role="grid" aria-label="8-week practice calendar">
              {habits.calendar.map((day) => {
                const bg =
                  day.count === 0
                    ? 'bg-slate-100'
                    : day.count === 1
                    ? 'bg-teal-200'
                    : day.count <= 3
                    ? 'bg-teal-500'
                    : 'bg-indigo-600';
                return (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.count} submission(s)`}
                    className={`aspect-square rounded-sm ${bg}`}
                  />
                );
              })}
            </div>
          </div>

          {/* Earned Achievement Badges (no filler!) */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500 mb-2">Earned achievements</h3>
            {habits.badges.length === 0 ? (
              <p className="text-sm text-slate-500">
                No badges unlocked yet. Badges unlock strictly from verified solves, diary reflections, and streaks.
              </p>
            ) : (
              <div className="space-y-2">
                {habits.badges.map((b) => (
                  <div key={b.id} className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="font-medium text-slate-900">{b.label}</span>
                    <span className="text-xs text-slate-500 text-right">{b.reason}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Contests, Olympiads & Sample Demo Cohort Comparison */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Contests, Olympiads & Assessments</h2>
            <button
              type="button"
              onClick={() => onNavigate('contests')}
              className="text-xs font-medium text-indigo-700 hover:underline"
            >
              Open Contest Arena
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="text-xs text-slate-500">Participated</div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                {contestsSummary.participated}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Wins (#1)</div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                {contestsSummary.wins}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Olympiad qualifiers</div>
              <div className="text-xl font-bold font-mono tabular-nums text-teal-700 mt-0.5">
                {contestsSummary.olympiadQualifications}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-2">
              Available rounds (explicitly labeled demo events)
            </h3>
            <div className="divide-y divide-slate-100">
              {contestsSummary.upcomingDemoEvents.map((ev) => (
                <div key={ev.id} className="py-2.5 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-slate-900">{ev.title}</div>
                    <div className="text-xs text-slate-500">
                      {ev.tierLabel} · {ev.startLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('contests')}
                    className="px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 rounded-md whitespace-nowrap"
                  >
                    View round
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Separated Sample Student Reference Data */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                {demoReferenceData.label}
              </span>
              <button
                type="button"
                onClick={() => setShowDemoComparison((v) => !v)}
                className="text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                {showDemoComparison ? 'Hide demo records' : 'Inspect demo records'}
              </button>
            </div>
            {showDemoComparison && (
              <div className="mt-3 space-y-2 text-xs text-slate-600">
                <p className="text-slate-500">{demoReferenceData.note}</p>
                {demoReferenceData.sampleStudents.map((s) => (
                  <div
                    key={s.name}
                    className="py-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="font-medium text-slate-800">{s.name}</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {s.uniqueSolved} solved ({s.independentSolves} indep / {s.hintAssisted} hint) · Rating {s.contestRating}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
