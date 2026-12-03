import React from 'react';
import { Award, Clock, Play, ShieldAlert } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { ActiveContestSession } from '../types';

interface ContestEventDTO {
  id: string;
  title: string;
  category: 'weekly' | 'monthly' | 'olympiad' | 'company_mock' | 'employer_hosted';
  tierLabel: string;
  isDemoEvent: boolean;
  status: string;
  durationMinutes: number;
  startLabel: string;
  rulesSummary: string;
  scoringRules: string;
  problemSlugs: string[];
  maxScore: number;
  problems: Array<{ slug: string; title: string; difficulty: string; topic: string }>;
  sampleLeaderboard: Array<{
    rank: number;
    handle: string;
    score: number;
    timeMinutes: number;
    mode: string;
    isDemo: boolean;
  }>;
  editorialNotes: string;
}

interface ContestAttemptDTO {
  id: string;
  contestId: string;
  mode: string;
  pasteRestricted: boolean;
  startedAt: string;
  submittedAt: string | null;
  score: number;
  maxScore: number;
  rank: number | null;
  solvedSlugs: string[];
}

interface ContestsViewProps {
  onStartContestSession: (session: ActiveContestSession) => void;
  onOpenProblem: (slug: string) => void;
}

const TABS: Array<{ id: ContestEventDTO['category']; label: string }> = [
  { id: 'weekly', label: 'Weekly Contests' },
  { id: 'monthly', label: 'Monthly Championships' },
  { id: 'olympiad', label: 'Olympiads' },
  { id: 'company_mock', label: 'Company-Style Mocks' },
  { id: 'employer_hosted', label: 'Employer-Hosted Rounds' },
];

export function ContestsView({ onStartContestSession, onOpenProblem }: ContestsViewProps) {
  const [activeTab, setActiveTab] = React.useState<ContestEventDTO['category']>('weekly');
  const [events, setEvents] = React.useState<ContestEventDTO[]>([]);
  const [attempts, setAttempts] = React.useState<ContestAttemptDTO[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [disclosureEvent, setDisclosureEvent] = React.useState<{
    event: ContestEventDTO;
    mode: 'practice' | 'ranked';
  } | null>(null);
  const [starting, setStarting] = React.useState(false);

  React.useEffect(() => {
    apiFetch<{ events: ContestEventDTO[]; attempts: ContestAttemptDTO[] }>('/api/contests')
      .then((res) => {
        setEvents(res.events);
        setAttempts(res.attempts);
      })
      .catch((err: any) => setError(err?.message ?? 'Could not load contests.'))
      .finally(() => setLoading(false));
  }, []);

  const visibleEvents = events.filter((e) => e.category === activeTab);

  async function confirmStart() {
    if (!disclosureEvent || starting) return;
    setStarting(true);
    setError(null);
    try {
      const res = await apiFetch<{
        attempt: {
          id: string;
          contestId: string;
          contestTitle: string;
          mode: 'practice' | 'ranked';
          pasteRestricted: boolean;
          durationMinutes: number;
          startedAt: string;
          problemSlugs: string[];
        };
      }>(`/api/contests/${encodeURIComponent(disclosureEvent.event.id)}/start`, {
        method: 'POST',
        body: JSON.stringify({ mode: disclosureEvent.mode }),
      });

      onStartContestSession({
        attemptId: res.attempt.id,
        contestId: res.attempt.contestId,
        contestTitle: res.attempt.contestTitle,
        mode: res.attempt.mode,
        pasteRestricted: res.attempt.pasteRestricted,
        durationMinutes: res.attempt.durationMinutes,
        startedAt: res.attempt.startedAt,
        problemSlugs: res.attempt.problemSlugs,
      });
    } catch (err: any) {
      setError(err?.message ?? 'Could not start contest attempt.');
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Contests, Olympiads & Assessments
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Timed Practice and Ranked rounds. All built-in events are clearly labeled as Demo Events until a live organizer publishes a round.
          </p>
        </div>
        <div className="text-xs text-slate-500 font-mono tabular-nums">
          Your completed rounds: {attempts.filter((a) => a.submittedAt).length}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg text-xs font-medium">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-md whitespace-nowrap transition-colors ${
              activeTab === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Rules Disclosure Panel before starting an attempt */}
      {disclosureEvent && (
        <div className="bg-white border border-indigo-300 rounded-xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-1.5 text-sm">
              <h2 className="font-bold text-slate-900">
                Pre-Round Rules Disclosure — {disclosureEvent.event.title}
              </h2>
              <p className="text-slate-700">
                Selected mode:{' '}
                <strong className="text-indigo-700">
                  {disclosureEvent.mode === 'ranked' ? 'Ranked Mode' : 'Practice Mode'}
                </strong>{' '}
                · Duration: <strong className="font-mono">{disclosureEvent.event.durationMinutes} minutes</strong>
              </p>
              <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
                <li>
                  {disclosureEvent.mode === 'ranked'
                    ? 'Gemini Live Coach is disabled and external clipboard pasting into the editor is restricted (internal editing and moving code within the editor remains permitted).'
                    : 'Gemini Live Coach and progressive hints are enabled in Practice mode.'}
                </li>
                <li>
                  Important transparency notice: an external paste restriction is a workspace setting recorded with your result — it is <strong>not</strong> proof that no outside help was used.
                </li>
                <li>{disclosureEvent.event.scoringRules}</li>
                <li>These attempt conditions (mode, paste rule, timestamp, score) are saved in your contest record.</li>
              </ul>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              disabled={starting}
              onClick={confirmStart}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
            >
              {starting ? 'Starting round...' : `Acknowledge rules & start ${disclosureEvent.mode} attempt`}
            </button>
            <button
              type="button"
              onClick={() => setDisclosureEvent(null)}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Event Cards */}
      {loading ? (
        <div className="h-56 bg-white border border-slate-200 rounded-xl animate-pulse" />
      ) : (
        <div className="space-y-6">
          {visibleEvents.map((ev) => (
            <article key={ev.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">
                    <span className="font-semibold text-amber-700">Sample Demo Event</span> · {ev.tierLabel} · {ev.startLabel}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{ev.title}</h2>
                  <p className="text-sm text-slate-600 max-w-3xl">{ev.rulesSummary}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDisclosureEvent({ event: ev, mode: 'practice' })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Practice mode (Gemini on)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDisclosureEvent({ event: ev, mode: 'ranked' })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg whitespace-nowrap"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Ranked timed attempt
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-100">
                <div className="lg:col-span-5 space-y-2">
                  <h3 className="text-xs font-semibold text-slate-500">Round Problems ({ev.problems.length})</h3>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                    {ev.problems.map((p, idx) => (
                      <div key={p.slug} className="px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-mono text-slate-400 mr-2">Q{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() => onOpenProblem(p.slug)}
                            className="font-semibold text-slate-900 hover:text-indigo-700"
                          >
                            {p.title}
                          </button>
                          <div className="text-slate-500 pl-6">{p.difficulty} · {p.topic}</div>
                        </div>
                        <span className="font-mono text-slate-500">100 pts</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 pt-1">
                    <strong>Scoring:</strong> {ev.scoringRules}
                  </p>
                </div>

                <div className="lg:col-span-4 space-y-2">
                  <h3 className="text-xs font-semibold text-slate-500">Sample Leaderboard (Demo Data)</h3>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                          <th className="py-2 px-3">Rank</th>
                          <th className="py-2 px-3">Handle</th>
                          <th className="py-2 px-3 text-right">Score</th>
                          <th className="py-2 px-3 text-right">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                        {ev.sampleLeaderboard.map((row) => (
                          <tr key={row.rank}>
                            <td className="py-2 px-3">#{row.rank}</td>
                            <td className="py-2 px-3 font-sans text-slate-800">{row.handle}</td>
                            <td className="py-2 px-3 text-right">{row.score}</td>
                            <td className="py-2 px-3 text-right text-slate-500">{row.timeMinutes}m</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="lg:col-span-3 space-y-2">
                  <h3 className="text-xs font-semibold text-slate-500">Post-Event Editorial Notes</h3>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3">
                    {ev.editorialNotes}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Real Student Participation History */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-teal-700" />
          <h2 className="text-base font-semibold text-slate-900">Your Contest & Assessment History (Real Attempts)</h2>
        </div>
        {attempts.length === 0 ? (
          <p className="text-sm text-slate-500">
            No real contest attempts recorded yet. Start any Practice or Ranked round above to record timed scores and conditions.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4">Event</th>
                  <th className="py-2 pr-4">Mode & Conditions</th>
                  <th className="py-2 pr-4 text-right">Score</th>
                  <th className="py-2 pr-4 text-right">Rank</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attempts.map((a) => {
                  const ev = events.find((e) => e.id === a.contestId);
                  return (
                    <tr key={a.id}>
                      <td className="py-2.5 pr-4 font-medium text-slate-900">{ev?.title ?? a.contestId}</td>
                      <td className="py-2.5 pr-4 text-slate-600">
                        {a.mode === 'ranked' ? 'Ranked' : 'Practice'}
                        {a.pasteRestricted ? ' · External paste restricted' : ' · Gemini enabled'}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono tabular-nums">
                        {a.score} / {a.maxScore}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono tabular-nums">
                        {a.rank ? `#${a.rank}` : '—'}
                      </td>
                      <td className="py-2.5 text-right text-slate-600">
                        {a.submittedAt ? `Completed ${new Date(a.submittedAt).toLocaleDateString()}` : 'In progress'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
