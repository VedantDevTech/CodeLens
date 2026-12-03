import React from 'react';
import { Check, Copy, ExternalLink, Link2, ShieldOff } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { BUG_CATEGORY_LABELS, LANGUAGE_LABELS } from '../types';
import type { BugCategory, LanguageId } from '../types';

interface ReportManagerResponse {
  reports: Array<{
    id: string;
    token: string;
    title: string;
    includeSkills: boolean;
    includeContests: boolean;
    includeOlympiads: boolean;
    selectedSubmissionIds: string[];
    selectedDiaryIds: string[];
    revoked: boolean;
    createdAt: string;
    revokedAt: string | null;
  }>;
  availableSubmissions: Array<{
    id: string;
    problemSlug: string;
    problemTitle: string;
    language: string;
    passedTests: number;
    totalTests: number;
    assistanceMode: string;
    createdAt: string;
  }>;
  availableDiaryEntries: Array<{
    id: string;
    problemSlug: string;
    problemTitle: string;
    bugCategory: BugCategory;
    explanation: string;
    shareInReport: boolean;
    createdAt: string;
  }>;
}

export function ReportView({ onPreviewReport }: { onPreviewReport: (token: string) => void }) {
  const [data, setData] = React.useState<ReportManagerResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [title, setTitle] = React.useState('CodeLens Verified Skill Report');
  const [includeSkills, setIncludeSkills] = React.useState(true);
  const [includeContests, setIncludeContests] = React.useState(true);
  const [includeOlympiads, setIncludeOlympiads] = React.useState(true);
  const [selectedSubs, setSelectedSubs] = React.useState<string[]>([]);
  const [selectedDiary, setSelectedDiary] = React.useState<string[]>([]);
  const [creating, setCreating] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<ReportManagerResponse>('/api/reports');
      setData(res);
      setSelectedSubs(res.availableSubmissions.slice(0, 3).map((s) => s.id));
      setSelectedDiary(res.availableDiaryEntries.filter((d) => d.shareInReport).map((d) => d.id));
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load recruiter reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      await apiFetch('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          title,
          includeSkills,
          includeContests,
          includeOlympiads,
          selectedSubmissionIds: selectedSubs,
          selectedDiaryIds: selectedDiary,
        }),
      });
      await load();
    } catch (err: any) {
      setError(err?.message ?? 'Could not create share link.');
    } finally {
      setCreating(false);
    }
  }

  async function handleRevoke(id: string) {
    try {
      await apiFetch(`/api/reports/${encodeURIComponent(id)}/revoke`, { method: 'POST' });
      await load();
    } catch (err: any) {
      setError(err?.message ?? 'Could not revoke link.');
    }
  }

  function copyLink(id: string, token: string) {
    const url = `${window.location.origin}/?report=${encodeURIComponent(token)}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Student-Controlled Recruiter Report
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Create or revoke read-only verification links backed by actual submissions. Your private Mistake Diary stays hidden unless you explicitly check individual entries below.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Builder Form */}
        <form
          onSubmit={handleCreate}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <h2 className="text-base font-semibold text-slate-900">Create Read-Only Share Link</h2>

          <label className="block">
            <span className="text-xs font-medium text-slate-700">Report title</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
            />
          </label>

          <div className="space-y-2 text-sm text-slate-700">
            <div className="text-xs font-semibold text-slate-500">Sections to include</div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={includeSkills} onChange={(e) => setIncludeSkills(e.target.checked)} />
              <span>Skill coverage & independent vs. hint-assisted solves</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={includeContests} onChange={(e) => setIncludeContests(e.target.checked)} />
              <span>Contest scores & rankings (with mode disclosure)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={includeOlympiads} onChange={(e) => setIncludeOlympiads(e.target.checked)} />
              <span>Olympiad qualification counts</span>
            </label>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-500">
              Selected accepted code samples ({selectedSubs.length})
            </div>
            {loading ? (
              <div className="h-16 bg-slate-100 rounded animate-pulse" />
            ) : !data?.availableSubmissions.length ? (
              <p className="text-xs text-slate-500">
                No accepted submissions yet. Solve any problem in the Coding Workspace to attach verified code evidence.
              </p>
            ) : (
              <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {data.availableSubmissions.map((s) => (
                  <label key={s.id} className="flex items-center justify-between gap-3 px-3 py-2 text-xs cursor-pointer hover:bg-slate-50">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedSubs.includes(s.id)}
                        onChange={(e) =>
                          setSelectedSubs((prev) =>
                            e.target.checked ? [...prev, s.id] : prev.filter((id) => id !== s.id)
                          )
                        }
                      />
                      <span className="font-medium text-slate-900">{s.problemTitle}</span>
                    </span>
                    <span className="font-mono text-slate-500">
                      {LANGUAGE_LABELS[s.language as LanguageId] ?? s.language} · {s.passedTests}/{s.totalTests} · {s.assistanceMode.replace(/_/g, ' ')}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-500">
              Mistake Diary entries (strictly private unless individually checked)
            </div>
            {!data?.availableDiaryEntries.length ? (
              <p className="text-xs text-slate-500">No Mistake Diary entries recorded.</p>
            ) : (
              <div className="max-h-36 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {data.availableDiaryEntries.map((d) => (
                  <label key={d.id} className="flex items-start gap-2 px-3 py-2 text-xs cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={selectedDiary.includes(d.id)}
                      onChange={(e) =>
                        setSelectedDiary((prev) =>
                          e.target.checked ? [...prev, d.id] : prev.filter((id) => id !== d.id)
                        )
                      }
                      className="mt-0.5"
                    />
                    <span>
                      <strong className="text-slate-900">{d.problemTitle}</strong> ({BUG_CATEGORY_LABELS[d.bugCategory] ?? d.bugCategory}) — {d.explanation || 'Reflection entry'}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg"
          >
            <Link2 className="w-4 h-4" />
            {creating ? 'Generating link...' : 'Create read-only share link'}
          </button>
        </form>

        {/* Active & Revoked Links List */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Your Generated Share Links</h2>
          {!data?.reports.length ? (
            <p className="text-sm text-slate-500">
              No share links created yet. Generate a link on the left to preview the read-only recruiter view or revoke access at any time.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.reports.map((r) => (
                <div key={r.id} className="py-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{r.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Created {new Date(r.createdAt).toLocaleString()} ·{' '}
                        {r.selectedSubmissionIds.length} code sample(s) · {r.selectedDiaryIds.length} shared diary note(s) ·{' '}
                        <span className={r.revoked ? 'text-red-700 font-semibold' : 'text-emerald-700 font-semibold'}>
                          {r.revoked ? 'Revoked' : 'Active'}
                        </span>
                      </div>
                    </div>
                  </div>
                  {!r.revoked && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPreviewReport(r.token)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Open read-only view
                      </button>
                      <button
                        type="button"
                        onClick={() => copyLink(r.id, r.token)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
                      >
                        {copiedId === r.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedId === r.id ? 'Copied URL' : 'Copy link'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRevoke(r.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-md"
                      >
                        <ShieldOff className="w-3.5 h-3.5" />
                        Revoke link
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

// ============================================================================
// PUBLIC READ-ONLY RECRUITER REPORT VIEW (Zero access to private dashboard)
// ============================================================================
export function PublicReportView({
  token,
  onExitPreview,
}: {
  token: string;
  onExitPreview?: () => void;
}) {
  const [report, setReport] = React.useState<any>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    setLoading(true);
    setError(null);
    apiFetch<{ report: any }>(`/api/public/report/${encodeURIComponent(token)}`)
      .then((res) => setReport(res.report))
      .catch((err: any) => setError(err?.message ?? 'Report unavailable.'))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <span className="text-lg font-bold tracking-tight text-slate-900">CodeLens</span>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span>Read-Only Recruiter Verification Report</span>
            {onExitPreview && (
              <button
                type="button"
                onClick={onExitPreview}
                className="px-3 py-1.5 font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md"
              >
                Close preview
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {loading ? (
          <div className="h-64 bg-white border border-slate-200 rounded-xl animate-pulse" />
        ) : error || !report ? (
          <div className="bg-white border border-red-200 rounded-xl p-8 text-center space-y-2">
            <h1 className="text-lg font-bold text-slate-900">Report Link Unavailable</h1>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        ) : (
          <>
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <div className="text-xs text-slate-500">
                  Generated {new Date(report.createdAt).toLocaleString()} · Student: {report.studentDisplayName} (@{report.studentHandle})
                </div>
                <h1 className="text-2xl font-bold text-slate-900 mt-1">{report.title}</h1>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-100">
                <div>
                  <div className="text-xs text-slate-500">Unique solved</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {report.summary.uniqueSolved}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Independent solves</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-teal-700">
                    {report.summary.independentSolves}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Hint-assisted</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-indigo-700">
                    {report.summary.hintAssistedSolves}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Solutions revealed</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-slate-700">
                    {report.summary.solutionsRevealed}
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                {report.privacyNote}
              </p>
            </section>

            {/* Skill Evidence */}
            {report.skills.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-semibold text-slate-900">Verified Skill Coverage & Evidence</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {report.skills.map((s: any) => (
                    <div key={s.category} className="text-xs">
                      <div className="flex justify-between mb-1">
                        <span className="font-medium text-slate-800">{s.category}</span>
                        <span className="font-mono tabular-nums text-slate-500">{s.solved}/{s.total}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${s.percent}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                {report.evidenceProblems.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 text-xs text-slate-600">
                    <strong>Verified solved problems: </strong>
                    {report.evidenceProblems.map((p: any) => `${p.title} (${p.difficulty})`).join(' · ')}
                  </div>
                )}
              </section>
            )}

            {/* Selected Code Samples */}
            {report.codeSamples.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-semibold text-slate-900">Selected Accepted Code Samples</h2>
                <div className="space-y-4">
                  {report.codeSamples.map((s: any) => (
                    <div key={s.id} className="border border-slate-200 rounded-lg overflow-hidden">
                      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-900">
                          {s.problemTitle} ({s.difficulty} · {s.topic})
                        </span>
                        <span className="font-mono text-slate-600">
                          {s.language} · {s.passedTests}/{s.totalTests} passed · {s.assistanceMode.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <pre className="p-4 bg-[#0F172A] text-slate-100 font-mono text-xs overflow-x-auto leading-5">
                        {s.code}
                      </pre>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Contest & Olympiad History */}
            {report.contestHistory.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <h2 className="text-base font-semibold text-slate-900">Contest & Assessment Results</h2>
                <div className="divide-y divide-slate-100 text-xs">
                  {report.contestHistory.map((c: any, idx: number) => (
                    <div key={idx} className="py-2.5 flex flex-wrap justify-between gap-2">
                      <span className="font-medium text-slate-900">{c.contestTitle}</span>
                      <span className="font-mono text-slate-600">
                        {c.score}/{c.maxScore} · Rank #{c.rank} · {c.mode}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Opt-in Shared Diary Entries */}
            {report.sharedDiary.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <h2 className="text-base font-semibold text-slate-900">Student-Selected Learning Reflections</h2>
                <div className="divide-y divide-slate-100 text-xs">
                  {report.sharedDiary.map((d: any) => (
                    <div key={d.id} className="py-2.5 space-y-1">
                      <div className="font-semibold text-slate-900">
                        {d.problemTitle} · {BUG_CATEGORY_LABELS[d.bugCategory as BugCategory] ?? d.bugCategory}
                      </div>
                      <p className="text-slate-600">{d.explanation}</p>
                      {d.eventualFix && <p className="text-teal-800">Fix: {d.eventualFix}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
