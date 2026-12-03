import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Clock,
  Eye,
  Monitor,
  PanelRightOpen,
  Play,
  RotateCcw,
  Send,
  Smartphone,
  Tablet,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { deepEqualClient, runAlgorithmInSandbox, transpileIfTypeScript } from '../lib/runners/jsRunner';
import { inspectSqlSchemaTables, runSqlAgainstDatasets } from '../lib/runners/sqlRunner';
import type { SqlTablePreview } from '../lib/runners/sqlRunner';
import { buildPreviewHtml, evaluateWebTaskInSandbox } from '../lib/runners/webRunner';
import { BUG_CATEGORY_LABELS, LANGUAGE_LABELS } from '../types';
import type {
  ActiveContestSession,
  BugCategory,
  DraftRecord,
  LanguageId,
  ProblemDetail,
  SubmissionRecord,
} from '../types';
import { CodeEditor } from './CodeEditor';
import { CoachPanel } from './CoachPanel';

interface WorkspaceViewProps {
  problemSlug: string;
  initialLanguage?: string;
  autoLoadDemoBuggy?: boolean;
  activeContest?: ActiveContestSession | null;
  onBackToLibrary: () => void;
  onOpenProblem: (slug: string, options?: { language?: string; loadDemoBuggy?: boolean }) => void;
  onDataChanged: () => void;
  onFinishContest?: () => void;
}

export function WorkspaceView({
  problemSlug,
  initialLanguage,
  autoLoadDemoBuggy = false,
  activeContest = null,
  onBackToLibrary,
  onOpenProblem,
  onDataChanged,
  onFinishContest,
}: WorkspaceViewProps) {
  const [problem, setProblem] = React.useState<ProblemDetail | null>(null);
  const [drafts, setDrafts] = React.useState<DraftRecord[]>([]);
  const [submissions, setSubmissions] = React.useState<SubmissionRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  // Active editor state
  const [language, setLanguage] = React.useState<LanguageId>('javascript');
  const [code, setCode] = React.useState('');
  const [webHtml, setWebHtml] = React.useState('');
  const [webCss, setWebCss] = React.useState('');
  const [webJs, setWebJs] = React.useState('');
  const [activeWebFile, setActiveWebFile] = React.useState<'html' | 'css' | 'js'>('css');
  const [previewWidth, setPreviewWidth] = React.useState<375 | 768 | 1024>(768);
  const [selectedLine, setSelectedLine] = React.useState(1);
  const [selectedLineText, setSelectedLineText] = React.useState('');

  // Layout panels
  const [leftTab, setLeftTab] = React.useState<'statement' | 'editorial' | 'submissions'>('statement');
  const [bottomTab, setBottomTab] = React.useState<'tests' | 'custom' | 'review' | 'sql_schema'>('tests');
  const [mobilePanel, setMobilePanel] = React.useState<'problem' | 'editor' | 'coach'>('editor');
  const [coachOpen, setCoachOpen] = React.useState(true);

  // Execution & evaluation state
  const [running, setRunning] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [runResults, setRunResults] = React.useState<any[] | null>(null);
  const [sqlTables, setSqlTables] = React.useState<SqlTablePreview[]>([]);
  const [sqlOutput, setSqlOutput] = React.useState<{ columns: string[]; rows: unknown[][]; error?: string } | null>(null);
  const [customInputText, setCustomInputText] = React.useState('');
  const [customOutput, setCustomOutput] = React.useState<{ output?: string; logs?: string[]; error?: string; runtimeMs?: number } | null>(null);
  const [latestSubmission, setLatestSubmission] = React.useState<SubmissionRecord | null>(null);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [pasteNotice, setPasteNotice] = React.useState<string | null>(null);
  const [draftSavedAt, setDraftSavedAt] = React.useState<string | null>(null);

  // Hints & Mistake Diary state
  const [hintsUsedCount, setHintsUsedCount] = React.useState(0);
  const [lastHintSummary, setLastHintSummary] = React.useState('');
  const [confirmReveal, setConfirmReveal] = React.useState(false);
  const [traceReplayStep, setTraceReplayStep] = React.useState(0);

  // Mistake Diary save form inside post-submission panel
  const [diaryOpen, setDiaryOpen] = React.useState(false);
  const [diaryType, setDiaryType] = React.useState<'mistake' | 'optimization'>('mistake');
  const [diaryCategory, setDiaryCategory] = React.useState<BugCategory>('duplicates');
  const [diaryInput, setDiaryInput] = React.useState('');
  const [diaryObserved, setDiaryObserved] = React.useState('');
  const [diaryExplanation, setDiaryExplanation] = React.useState('');
  const [diaryFix, setDiaryFix] = React.useState('');
  const [savingDiary, setSavingDiary] = React.useState(false);
  const [savedDiaryFollowUp, setSavedDiaryFollowUp] = React.useState<{
    slug: string;
    title: string;
    topic: string;
    difficulty: string;
    reason: string;
  } | null>(null);

  // Contest countdown timer
  const [remainingSeconds, setRemainingSeconds] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (!activeContest) {
      setRemainingSeconds(null);
      return;
    }
    const endMs = new Date(activeContest.startedAt).getTime() + activeContest.durationMinutes * 60 * 1000;
    const tick = () => setRemainingSeconds(Math.max(0, Math.floor((endMs - Date.now()) / 1000)));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [activeContest]);

  // Load problem + drafts + submissions from server
  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError(null);
      setRunResults(null);
      setLatestSubmission(null);
      setCustomOutput(null);
      setSqlOutput(null);
      setSavedDiaryFollowUp(null);
      setDiaryOpen(false);
      setHintsUsedCount(0);
      setLastHintSummary('');
      setConfirmReveal(false);

      try {
        const res = await apiFetch<{
          problem: ProblemDetail;
          drafts: DraftRecord[];
          submissions: SubmissionRecord[];
        }>(`/api/problems/${encodeURIComponent(problemSlug)}`);
        if (cancelled) return;

        const p = res.problem;
        setProblem(p);
        setDrafts(res.drafts);
        setSubmissions(res.submissions);

        const defaultLang: LanguageId =
          initialLanguage && p.supportedLanguages.includes(initialLanguage as LanguageId)
            ? (initialLanguage as LanguageId)
            : p.executableLanguages[0] ?? p.supportedLanguages[0] ?? 'javascript';

        setLanguage(defaultLang);

        const existingDraft = res.drafts.find((d) => d.language === defaultLang);
        if (autoLoadDemoBuggy && p.buggySampleAttempt && defaultLang === p.buggySampleAttempt.language) {
          setCode(p.buggySampleAttempt.code);
          setStatusMessage('Loaded explicitly labeled Demo Buggy Sample Attempt. Click Run to inspect [5, 5, 3].');
        } else if (p.kind === 'web') {
          setWebHtml(existingDraft?.web_html || p.webStarter?.html || '');
          setWebCss(existingDraft?.web_css || p.webStarter?.css || '');
          setWebJs(existingDraft?.web_js || p.webStarter?.js || '');
          setCode('');
        } else if (existingDraft && existingDraft.code) {
          setCode(existingDraft.code);
          setDraftSavedAt(existingDraft.updated_at);
        } else {
          setCode(p.starterCode[defaultLang] ?? '');
        }

        if (p.kind === 'algorithm' && p.visibleTests[0]) {
          const firstArgs = p.visibleTests[0].args;
          setCustomInputText(JSON.stringify(firstArgs.length === 1 ? firstArgs[0] : firstArgs));
        }
        if (p.kind === 'sql' && p.visibleSqlDataset) {
          inspectSqlSchemaTables(p.visibleSqlDataset.setupSql)
            .then((tables) => {
              if (!cancelled) setSqlTables(tables);
            })
            .catch(() => {});
        } else {
          setSqlTables([]);
        }
      } catch (err: any) {
        if (!cancelled) setLoadError(err?.message ?? 'Could not load problem.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [problemSlug, initialLanguage, autoLoadDemoBuggy]);

  // Autosave drafts to SQLite with debounce so reload ALWAYS restores draft & language
  React.useEffect(() => {
    if (!problem || loading) return;
    const timer = window.setTimeout(async () => {
      try {
        const res = await apiFetch<{ saved: boolean; updatedAt: string }>(
          `/api/drafts/${encodeURIComponent(problem.slug)}`,
          {
            method: 'PUT',
            body: JSON.stringify({
              language,
              code,
              webHtml,
              webCss,
              webJs,
            }),
          }
        );
        setDraftSavedAt(res.updatedAt);
      } catch {
        // Silent background save error — user can still manually edit/submit
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [problem, language, code, webHtml, webCss, webJs, loading]);

  // Prompt syntax error check (only for JS/TS)
  const syntaxWarning = React.useMemo(() => {
    if (!problem || problem.kind !== 'algorithm') return null;
    if (language !== 'javascript' && language !== 'typescript') return null;
    if (!code.trim()) return null;
    const { syntaxError } = transpileIfTypeScript(code, language);
    return syntaxError ?? null;
  }, [problem, language, code]);

  function handleLanguageSwitch(nextLang: LanguageId) {
    if (!problem) return;
    setLanguage(nextLang);
    const saved = drafts.find((d) => d.language === nextLang);
    setCode(saved?.code ?? problem.starterCode[nextLang] ?? '');
    setRunResults(null);
    setStatusMessage(null);
  }

  function handleReset() {
    if (!problem) return;
    if (problem.kind === 'web') {
      setWebHtml(problem.webStarter?.html ?? '');
      setWebCss(problem.webStarter?.css ?? '');
      setWebJs(problem.webStarter?.js ?? '');
    } else {
      setCode(problem.starterCode[language] ?? '');
    }
    setStatusMessage('Reset to starter template.');
  }

  function handleLoadBuggyDemo() {
    if (!problem?.buggySampleAttempt) return;
    setLanguage(problem.buggySampleAttempt.language);
    setCode(problem.buggySampleAttempt.code);
    setRunResults(null);
    setLatestSubmission(null);
    setStatusMessage(
      'Loaded Demo Buggy Sample Attempt. Click Run to observe [5, 5, 3] returning 5 instead of 3.'
    );
  }

  const isExecutable = Boolean(problem && problem.executableLanguages.includes(language));
  const isRankedMode = activeContest?.mode === 'ranked';

  // RUN VISIBLE TESTS (Isolated Browser Sandbox)
  async function handleRun() {
    if (!problem || running) return;
    if (!isExecutable) {
      setStatusMessage(
        `Execution runner is unavailable for ${LANGUAGE_LABELS[language]}. Switch to ${problem.executableLanguages.map((l) => LANGUAGE_LABELS[l]).join(' or ')} to execute tests.`
      );
      return;
    }

    setRunning(true);
    setStatusMessage(null);
    setBottomTab('tests');

    try {
      if (problem.kind === 'algorithm') {
        const { results, syntaxError } = await runAlgorithmInSandbox({
          code,
          language,
          functionName: problem.functionName!,
          harnessType: problem.harnessType,
          cases: problem.visibleTests,
        });

        const evaluated = results.map((r, idx) => {
          const tc = problem.visibleTests[idx];
          const passed = !r.error && !r.timedOut && deepEqualClient(r.actual, tc.expected);
          return {
            ...r,
            args: tc.args,
            expected: tc.expected,
            passed,
          };
        });
        setRunResults(evaluated);
        if (syntaxError) {
          setStatusMessage(`Syntax error: ${syntaxError}`);
        } else {
          const passCount = evaluated.filter((e) => e.passed).length;
          setStatusMessage(`Visible tests: ${passCount}/${evaluated.length} passed.`);
        }
      } else if (problem.kind === 'sql' && problem.visibleSqlDataset) {
        const res = await runSqlAgainstDatasets(code, [problem.visibleSqlDataset]);
        const first = res[0];
        setSqlOutput({ columns: first.columns, rows: first.rows, error: first.error });
        setRunResults([
          {
            id: first.id,
            label: first.label,
            passed: !first.error,
            error: first.error,
            runtimeMs: first.runtimeMs,
          },
        ]);
        setStatusMessage(
          first.error ? `SQL error: ${first.error}` : `Query returned ${first.rows.length} row(s) in ${first.runtimeMs}ms.`
        );
      } else if (problem.kind === 'web') {
        const checks = await evaluateWebTaskInSandbox(problem.slug, webHtml, webCss, webJs);
        setRunResults(checks);
        const passCount = checks.filter((c) => c.passed).length;
        setStatusMessage(`Web checks: ${passCount}/${checks.length} passed.`);
      }
    } catch (err: any) {
      setStatusMessage(err?.message ?? 'Execution failed.');
    } finally {
      setRunning(false);
    }
  }

  // RUN CUSTOM INPUT
  async function handleRunCustomInput() {
    if (!problem || problem.kind !== 'algorithm' || !isExecutable) return;
    setRunning(true);
    setCustomOutput(null);
    try {
      let parsed: unknown;
      try {
        parsed = JSON.parse(customInputText);
      } catch {
        setCustomOutput({ error: 'Custom input must be valid JSON (for multi-argument functions, pass an array like [[2,7,11,15], 9]).' });
        setRunning(false);
        return;
      }

      const expectedArgCount = problem.visibleTests[0]?.args.length ?? 1;
      const args = expectedArgCount === 1 ? [parsed] : Array.isArray(parsed) ? parsed : [parsed];

      const { results } = await runAlgorithmInSandbox({
        code,
        language,
        functionName: problem.functionName!,
        harnessType: problem.harnessType,
        cases: [{ id: 'custom', label: 'Custom Input', args }],
      });
      const r = results[0];
      setCustomOutput({
        output: r.error ? undefined : JSON.stringify(r.actual),
        logs: r.logs,
        error: r.error,
        runtimeMs: r.runtimeMs,
      });
    } finally {
      setRunning(false);
    }
  }

  // SUBMIT (Server-coordinated hidden evaluation + authoritative server grading + Gemini review)
  async function handleSubmit() {
    if (!problem || submitting) return;
    if (!isExecutable) {
      setStatusMessage(
        `Cannot submit in ${LANGUAGE_LABELS[language]} because its runtime is unavailable. Switch to ${problem.executableLanguages.map((l) => LANGUAGE_LABELS[l]).join(' or ')}.`
      );
      return;
    }

    setSubmitting(true);
    setStatusMessage('Evaluating against visible and hidden evaluation suite...');
    setBottomTab('review');
    setTraceReplayStep(0);

    try {
      // 1. Dynamically fetch test inputs from server (never in client bundle; expected answers stay strictly on server!)
      const prep = await apiFetch<any>('/api/evaluate/prepare', {
        method: 'POST',
        body: JSON.stringify({ problemSlug: problem.slug }),
      });

      let executionResults: any[] = [];
      let totalRuntimeMs = 0;

      if (prep.kind === 'algorithm') {
        const exec = await runAlgorithmInSandbox({
          code,
          language,
          functionName: prep.functionName,
          harnessType: prep.harnessType,
          cases: prep.cases,
        });
        executionResults = exec.results;
        totalRuntimeMs = exec.totalRuntimeMs;
      } else if (prep.kind === 'sql') {
        const sqlRes = await runSqlAgainstDatasets(code, prep.datasets);
        executionResults = sqlRes;
        totalRuntimeMs = sqlRes.reduce((acc, r) => acc + r.runtimeMs, 0);
        if (sqlRes[0]) {
          setSqlOutput({ columns: sqlRes[0].columns, rows: sqlRes[0].rows, error: sqlRes[0].error });
        }
      } else if (prep.kind === 'web') {
        const webRes = await evaluateWebTaskInSandbox(problem.slug, webHtml, webCss, webJs);
        executionResults = webRes;
        totalRuntimeMs = 50;
      }

      // 2. Submit actual outputs to server for authoritative grading, persistence, and Gemini feedback
      const combinedCode =
        problem.kind === 'web'
          ? `<!-- HTML -->\n${webHtml}\n\n/* CSS */\n${webCss}\n\n// JS\n${webJs}`
          : code;

      const res = await apiFetch<{ submission: SubmissionRecord }>('/api/submissions', {
        method: 'POST',
        body: JSON.stringify({
          problemSlug: problem.slug,
          language,
          code: combinedCode,
          hintsUsed: hintsUsedCount,
          contestId: activeContest?.contestId ?? null,
          contestMode: activeContest?.mode ?? null,
          pasteRestricted: activeContest?.pasteRestricted ?? false,
          executionResults,
          runtimeMs: totalRuntimeMs,
        }),
      });

      const sub = res.submission;
      setLatestSubmission(sub);
      setSubmissions((prev) => [sub, ...prev]);

      if (sub.editorialUnlocked && sub.editorial) {
        setProblem((prev) =>
          prev
            ? {
                ...prev,
                status: sub.verdict === 'Accepted' ? 'solved' : prev.status,
                editorialUnlocked: true,
                editorial: sub.editorial,
              }
            : prev
        );
      }

      // Pre-fill Mistake Diary fields accurately from the observed submission
      if (sub.verdict !== 'Accepted') {
        setDiaryType('mistake');
        setDiaryCategory(
          (sub.aiReview?.suggestedBugCategory as BugCategory) ||
            (problem.slug === 'second-distinct-maximum' ? 'duplicates' : 'boundary_errors')
        );
        setDiaryInput(sub.failingCase?.inputDisplay ?? '');
        setDiaryObserved(
          sub.failingCase
            ? `Expected ${sub.failingCase.expectedDisplay}, observed ${sub.failingCase.actualDisplay}`
            : sub.verdict
        );
        setDiaryExplanation(sub.aiReview?.targetedHint ?? '');
        setDiaryOpen(true);
      } else {
        // After acceptance, allow saving either the mistake resolved during this session OR an optimization note
        if (hintsUsedCount > 0 || submissions.some((s) => s.verdict !== 'Accepted')) {
          setDiaryType('mistake');
          setDiaryCategory(problem.slug === 'second-distinct-maximum' ? 'duplicates' : 'boundary_errors');
          if (!diaryInput && problem.slug === 'second-distinct-maximum') {
            setDiaryInput('[5, 5, 3]');
            setDiaryObserved('Earlier attempt returned 5 instead of 3 on duplicate maximum.');
            setDiaryExplanation('Did not skip duplicate values equal to the current maximum before updating second.');
            setDiaryFix('Skipped elements equal to first/second and initialized trackers to null.');
          }
        } else {
          setDiaryType('optimization');
        }
      }

      setStatusMessage(
        `${sub.verdict} (${sub.passedTests}/${sub.totalTests} tests passed in ${sub.runtimeMs}ms).`
      );
      onDataChanged();
    } catch (err: any) {
      setStatusMessage(err?.message ?? 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  }

  // END ATTEMPT & REVEAL SOLUTION
  async function handleRevealSolution() {
    if (!problem) return;
    try {
      const res = await apiFetch<{ editorial: ProblemDetail['editorial']; solutionRevealed: boolean }>(
        `/api/problems/${encodeURIComponent(problem.slug)}/reveal`,
        { method: 'POST' }
      );
      setProblem((prev) =>
        prev
          ? { ...prev, editorialUnlocked: true, solutionRevealed: true, editorial: res.editorial }
          : prev
      );
      setConfirmReveal(false);
      setLeftTab('editorial');
      onDataChanged();
    } catch (err: any) {
      setStatusMessage(err?.message ?? 'Could not reveal editorial.');
    }
  }

  // SAVE MISTAKE DIARY ENTRY
  async function handleSaveDiary(e: React.FormEvent) {
    e.preventDefault();
    if (!problem || savingDiary) return;
    setSavingDiary(true);
    try {
      const res = await apiFetch<{
        id: string;
        followupProblem: {
          slug: string;
          title: string;
          topic: string;
          difficulty: string;
          reason: string;
        } | null;
      }>('/api/diary', {
        method: 'POST',
        body: JSON.stringify({
          problemSlug: problem.slug,
          submissionId: latestSubmission?.id ?? null,
          entryType: diaryType,
          bugCategory: diaryCategory,
          triggeringInput: diaryInput,
          observedBehavior: diaryObserved,
          explanation: diaryExplanation,
          hintUsed: lastHintSummary,
          eventualFix: diaryFix,
        }),
      });
      setSavedDiaryFollowUp(res.followupProblem);
      setDiaryOpen(false);
      onDataChanged();
    } catch (err: any) {
      setStatusMessage(err?.message ?? 'Could not save diary entry.');
    } finally {
      setSavingDiary(false);
    }
  }

  // Compute last observed execution context for Gemini Live Coach
  const coachExecutionContext = React.useMemo(() => {
    if (latestSubmission) {
      return {
        verdict: latestSubmission.verdict,
        failingInput: latestSubmission.failingCase?.inputDisplay,
        expected: latestSubmission.failingCase?.expectedDisplay,
        actual: latestSubmission.failingCase?.actualDisplay,
        error: latestSubmission.failingCase?.error,
      };
    }
    if (runResults && runResults.length > 0) {
      const fail = runResults.find((r) => !r.passed);
      if (fail) {
        return {
          verdict: fail.error ? 'Error' : 'Wrong Answer (Visible Run)',
          failingInput: fail.args ? JSON.stringify(fail.args.length === 1 ? fail.args[0] : fail.args) : fail.label,
          expected: fail.expected !== undefined ? JSON.stringify(fail.expected) : undefined,
          actual: fail.actual !== undefined ? JSON.stringify(fail.actual) : fail.detail,
          error: fail.error,
        };
      }
      return { verdict: 'All visible tests passed' };
    }
    return null;
  }, [latestSubmission, runResults]);

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 py-8">
        <div className="h-[68vh] bg-white border border-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (loadError || !problem) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 py-8">
        <div className="bg-white border border-red-200 rounded-xl p-6 text-red-700">
          <p className="font-semibold">Unable to load problem</p>
          <p className="text-sm mt-1">{loadError}</p>
          <button
            type="button"
            onClick={onBackToLibrary}
            className="mt-4 px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg"
          >
            Back to Practice Library
          </button>
        </div>
      </div>
    );
  }

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-4 py-3 flex flex-col gap-3 min-h-[calc(100vh-56px)]">
      {/* Contest Timer & Mode Strip (when solving inside a Contest) */}
      {activeContest && (
        <div className="bg-slate-900 text-white rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold">{activeContest.contestTitle}</span>
            <span className="text-slate-400">·</span>
            <span className={isRankedMode ? 'text-amber-300 font-semibold' : 'text-teal-300 font-semibold'}>
              {isRankedMode ? 'Ranked Mode (Gemini disabled · External paste restricted)' : 'Practice Mode (Gemini enabled)'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {remainingSeconds !== null && (
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-sm font-semibold">
                <Clock className="w-4 h-4 text-teal-300" />
                {formatTimer(remainingSeconds)}
              </span>
            )}
            <div className="flex items-center gap-1">
              {activeContest.problemSlugs.map((slug, idx) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => onOpenProblem(slug)}
                  className={`px-2 py-1 rounded text-xs font-mono ${
                    slug === problem.slug
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Q{idx + 1}
                </button>
              ))}
            </div>
            {onFinishContest && (
              <button
                type="button"
                onClick={onFinishContest}
                className="px-3 py-1 bg-teal-600 hover:bg-teal-500 text-white font-semibold rounded-md whitespace-nowrap"
              >
                Finish round
              </button>
            )}
          </div>
        </div>
      )}

      {/* Workspace Subheader */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToLibrary}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Library
          </button>
          <span className="text-slate-300">/</span>
          <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
            {problem.id}. {problem.title}
          </h1>
          <span className="hidden sm:inline text-xs text-slate-500 whitespace-nowrap">
            {problem.difficulty} · {problem.topic} · ~{problem.estimatedMinutes}m
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Featured Interactive Demo quick-load button */}
          {problem.buggySampleAttempt && (
            <button
              type="button"
              onClick={handleLoadBuggyDemo}
              className="px-3 py-1.5 text-xs font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg whitespace-nowrap"
            >
              Load buggy demo attempt
            </button>
          )}

          {!coachOpen && (
            <button
              type="button"
              onClick={() => setCoachOpen(true)}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg whitespace-nowrap"
            >
              <PanelRightOpen className="w-3.5 h-3.5" />
              Open Gemini Coach
            </button>
          )}
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden grid grid-cols-3 gap-1 p-1 bg-slate-200/70 rounded-lg text-xs font-medium">
        {(['problem', 'editor', 'coach'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setMobilePanel(tab)}
            className={`py-2 rounded-md capitalize ${
              mobilePanel === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {tab === 'coach' ? 'Gemini Coach' : tab}
          </button>
        ))}
      </div>

      {/* THREE-PANEL DESKTOP WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
        {/* LEFT PANEL: Problem Statement / Editorial / Submissions */}
        <section
          aria-label="Problem details"
          className={`${
            mobilePanel === 'problem' ? 'flex' : 'hidden lg:flex'
          } flex-col bg-white border border-slate-200 rounded-xl overflow-hidden lg:h-[calc(100vh-148px)] ${
            coachOpen ? 'lg:col-span-4' : 'lg:col-span-5'
          }`}
        >
          <div className="flex items-center border-b border-slate-200 px-3 bg-slate-50">
            {(
              [
                { id: 'statement', label: 'Statement' },
                { id: 'editorial', label: problem.editorialUnlocked ? 'Editorial' : 'Editorial (Locked)' },
                { id: 'submissions', label: `Submissions (${submissions.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setLeftTab(t.id)}
                className={`px-3 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                  leftTab === t.id
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm text-slate-700 leading-relaxed">
            {leftTab === 'statement' && (
              <>
                <div className="text-xs text-slate-500">
                  {problem.category} · {problem.topic} · {problem.totalTestCount} evaluation case(s) ({problem.hiddenTestCount} hidden)
                </div>

                <p className="text-slate-800">{problem.statement}</p>

                <div>
                  <h2 className="text-xs font-semibold text-slate-900 mb-1.5">Input / Output Specification</h2>
                  <p className="text-xs text-slate-600 font-mono bg-slate-50 border border-slate-200 rounded-lg p-3">
                    {problem.ioSpecification}
                  </p>
                </div>

                {problem.sqlSchemaDescription && (
                  <div>
                    <h2 className="text-xs font-semibold text-slate-900 mb-1.5">Database Schema</h2>
                    <pre className="text-xs font-mono bg-slate-900 text-slate-100 rounded-lg p-3 overflow-x-auto">
                      {problem.sqlSchemaDescription}
                    </pre>
                  </div>
                )}

                <div className="space-y-3">
                  <h2 className="text-xs font-semibold text-slate-900">Worked Examples</h2>
                  {problem.examples.map((ex, idx) => (
                    <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs space-y-1.5">
                      <div className="font-semibold text-slate-900">Example {idx + 1}</div>
                      <div className="font-mono text-slate-800">
                        <span className="text-slate-500">Input: </span>
                        {ex.input}
                      </div>
                      <div className="font-mono text-teal-800">
                        <span className="text-slate-500">Output: </span>
                        {ex.output}
                      </div>
                      <div className="text-slate-600">{ex.explanation}</div>
                    </div>
                  ))}
                </div>

                <div>
                  <h2 className="text-xs font-semibold text-slate-900 mb-1.5">Constraints</h2>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600">
                    {problem.constraints.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>

                {problem.webChecks && (
                  <div>
                    <h2 className="text-xs font-semibold text-slate-900 mb-1.5">Evaluation Viewports & Checks</h2>
                    <ul className="space-y-1.5 text-xs text-slate-600">
                      {problem.webChecks.map((chk) => (
                        <li key={chk.id} className="flex items-start gap-2">
                          <span className="font-mono text-indigo-700 shrink-0">
                            {chk.viewportWidth ? `${chk.viewportWidth}px` : 'DOM'}
                          </span>
                          <span>
                            <strong className="text-slate-800">{chk.label}:</strong> {chk.description}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Explicit End attempt and reveal solution control */}
                {!problem.editorialUnlocked && !isRankedMode && (
                  <div className="pt-4 border-t border-slate-100">
                    {!confirmReveal ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReveal(true)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        End attempt and reveal solution
                      </button>
                    ) : (
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs space-y-2">
                        <p className="text-amber-900 font-medium">
                          Revealing the editorial marks this problem as Solution Revealed and schedules it for independent revision.
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleRevealSolution}
                            className="px-3 py-1.5 bg-amber-700 text-white font-semibold rounded-md"
                          >
                            Confirm reveal
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReveal(false)}
                            className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-md"
                          >
                            Keep trying
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {leftTab === 'editorial' && (
              problem.editorialUnlocked && problem.editorial ? (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">Editorial Summary</h2>
                    <p className="mt-1 text-sm text-slate-700">{problem.editorial.summary}</p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900">Detailed Approach</h3>
                    <p className="mt-1 text-xs text-slate-600">{problem.editorial.approach}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <div>
                      <span className="text-slate-500 block">Time Complexity</span>
                      <span className="font-mono font-semibold text-slate-900">{problem.editorial.timeComplexity}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Space Complexity</span>
                      <span className="font-mono font-semibold text-slate-900">{problem.editorial.spaceComplexity}</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900 mb-1">Key Edge Cases</h3>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600">
                      {problem.editorial.edgeCases.map((e, i) => (
                        <li key={i}>{e}</li>
                      ))}
                    </ul>
                  </div>
                  {problem.editorial.optimizedCode[language] || problem.editorial.optimizedCode.javascript || problem.editorial.optimizedCode.sql ? (
                    <div>
                      <h3 className="text-xs font-semibold text-slate-900 mb-1.5">Reference Implementation</h3>
                      <pre className="p-3 bg-[#0F172A] text-slate-100 font-mono text-xs rounded-lg overflow-x-auto">
                        {problem.editorial.optimizedCode[language] ??
                          problem.editorial.optimizedCode.javascript ??
                          problem.editorial.optimizedCode.sql}
                      </pre>
                    </div>
                  ) : null}
                  {problem.editorial.webReference && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold text-slate-900">Reference Web Files</h3>
                      <pre className="p-3 bg-[#0F172A] text-slate-100 font-mono text-xs rounded-lg overflow-x-auto">
                        {problem.editorial.webReference.css || problem.editorial.webReference.js}
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-8 text-center space-y-3">
                  <p className="text-sm font-medium text-slate-900">Editorial is hidden during your active attempt</p>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Submit an accepted solution or choose “End attempt and reveal solution” to unlock the full editorial and reference code.
                  </p>
                  {!isRankedMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setLeftTab('statement');
                        setConfirmReveal(true);
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                    >
                      End attempt and reveal solution
                    </button>
                  )}
                </div>
              )
            )}

            {leftTab === 'submissions' && (
              submissions.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">
                  No submissions recorded for this problem yet. Run your tests and click Submit when ready.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {submissions.map((s) => {
                    const pass = s.passedTests ?? s.passed_tests ?? 0;
                    const tot = s.totalTests ?? s.total_tests ?? 0;
                    const mode = s.assistanceMode ?? s.assistance_mode ?? 'independent';
                    return (
                      <div key={s.id} className="py-3 space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-semibold ${
                              s.verdict === 'Accepted' ? 'text-emerald-700' : 'text-red-700'
                            }`}
                          >
                            {s.verdict}
                          </span>
                          <span className="font-mono text-slate-500 tabular-nums">
                            {pass}/{tot} tests · {s.runtimeMs ?? s.runtime_ms ?? 0}ms
                          </span>
                        </div>
                        <div className="text-slate-500 flex flex-wrap gap-2">
                          <span>{LANGUAGE_LABELS[s.language as LanguageId] ?? s.language}</span>
                          <span>·</span>
                          <span>{mode.replace(/_/g, ' ')}</span>
                          <span>·</span>
                          <span>{new Date(s.createdAt ?? s.created_at ?? '').toLocaleString()}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setLatestSubmission(s);
                            setBottomTab('review');
                          }}
                          className="text-indigo-700 font-medium hover:underline"
                        >
                          Inspect feedback & code
                        </button>
                      </div>
                    );
                  })}
                </div>
              )
            )}
          </div>
        </section>

        {/* CENTER PANEL: Code Editor + Runner Controls + Output / Review */}
        <section
          aria-label="Coding editor and execution output"
          className={`${
            mobilePanel === 'editor' ? 'flex' : 'hidden lg:flex'
          } flex-col gap-3 min-h-0 lg:h-[calc(100vh-148px)] ${
            coachOpen ? 'lg:col-span-5' : 'lg:col-span-7'
          }`}
        >
          {/* Editor Toolbar */}
          <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {problem.kind === 'web' ? (
                <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg text-xs">
                  {(['html', 'css', 'js'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setActiveWebFile(f)}
                      className={`px-2.5 py-1 rounded-md font-mono uppercase ${
                        activeWebFile === f ? 'bg-white text-slate-900 font-semibold shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              ) : (
                <select
                  aria-label="Select programming language"
                  value={language}
                  onChange={(e) => handleLanguageSwitch(e.target.value as LanguageId)}
                  className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-indigo-600"
                >
                  {problem.supportedLanguages.map((lang) => {
                    const runnable = problem.executableLanguages.includes(lang);
                    return (
                      <option key={lang} value={lang}>
                        {LANGUAGE_LABELS[lang] ?? lang} {runnable ? '(Runnable)' : '(Draft & Coach only)'}
                      </option>
                    );
                  })}
                </select>
              )}

              {draftSavedAt && (
                <span className="hidden sm:inline text-[11px] text-slate-400 whitespace-nowrap">
                  Draft saved
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                title="Reset to starter code"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>

              <button
                type="button"
                disabled={running || !isExecutable}
                onClick={handleRun}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 disabled:opacity-45 rounded-lg whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                {running ? 'Running...' : 'Run'}
              </button>

              <button
                type="button"
                disabled={submitting || !isExecutable}
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 rounded-lg whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>

          {/* Honest Language Availability / Paste Restriction Notices */}
          {!isExecutable && (
            <div className="px-3.5 py-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-center justify-between gap-2">
              <span>
                <strong>{LANGUAGE_LABELS[language]} runner is not active in this sandbox.</strong> Your draft and Gemini Live Coach still work; switch to{' '}
                {problem.executableLanguages.map((l) => LANGUAGE_LABELS[l]).join(' or ')} to execute tests.
              </span>
              <button
                type="button"
                onClick={() => handleLanguageSwitch(problem.executableLanguages[0])}
                className="px-2.5 py-1 bg-amber-800 text-white font-semibold rounded whitespace-nowrap"
              >
                Switch to {LANGUAGE_LABELS[problem.executableLanguages[0]]}
              </button>
            </div>
          )}

          {pasteNotice && (
            <div className="px-3.5 py-2 bg-slate-900 text-amber-200 rounded-lg text-xs flex items-center justify-between gap-2">
              <span>{pasteNotice}</span>
              <button type="button" onClick={() => setPasteNotice(null)} className="underline">
                Dismiss
              </button>
            </div>
          )}

          {/* Main Code Editor Area */}
          <div className="flex-1 min-h-[240px]">
            {problem.kind === 'web' ? (
              <CodeEditor
                value={activeWebFile === 'html' ? webHtml : activeWebFile === 'css' ? webCss : webJs}
                onChange={(val) => {
                  if (activeWebFile === 'html') setWebHtml(val);
                  else if (activeWebFile === 'css') setWebCss(val);
                  else setWebJs(val);
                }}
                languageLabel={activeWebFile.toUpperCase()}
                selectedLine={selectedLine}
                onSelectLine={(num, txt) => {
                  setSelectedLine(num);
                  setSelectedLineText(txt);
                }}
                pasteRestricted={Boolean(activeContest?.pasteRestricted)}
                onPasteBlocked={() =>
                  setPasteNotice('External paste is restricted during Ranked mode (internal editing remains active; paste restriction is a workspace rule, not proof against external help).')
                }
                onRunShortcut={handleRun}
              />
            ) : (
              <CodeEditor
                value={code}
                onChange={setCode}
                languageLabel={LANGUAGE_LABELS[language] ?? language}
                selectedLine={selectedLine}
                onSelectLine={(num, txt) => {
                  setSelectedLine(num);
                  setSelectedLineText(txt);
                }}
                pasteRestricted={Boolean(activeContest?.pasteRestricted)}
                onPasteBlocked={() =>
                  setPasteNotice('External paste is restricted during Ranked mode (internal editing remains active; paste restriction is a workspace rule, not proof against external help).')
                }
                onRunShortcut={handleRun}
              />
            )}
          </div>

          {/* Bottom Console: Test Results / Live Web Preview / SQL Schema / Post-Submission Review */}
          <div className="h-[44%] min-h-[220px] bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-3 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setBottomTab('tests')}
                  className={`px-3 py-2 text-xs font-medium border-b-2 whitespace-nowrap ${
                    bottomTab === 'tests'
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {problem.kind === 'web' ? 'Preview & Checks' : problem.kind === 'sql' ? 'Query Output' : 'Test Results'}
                </button>

                {problem.kind === 'algorithm' && (
                  <button
                    type="button"
                    onClick={() => setBottomTab('custom')}
                    className={`px-3 py-2 text-xs font-medium border-b-2 whitespace-nowrap ${
                      bottomTab === 'custom'
                        ? 'border-indigo-600 text-indigo-700'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Custom Input
                  </button>
                )}

                {problem.kind === 'sql' && (
                  <button
                    type="button"
                    onClick={() => setBottomTab('sql_schema')}
                    className={`px-3 py-2 text-xs font-medium border-b-2 whitespace-nowrap ${
                      bottomTab === 'sql_schema'
                        ? 'border-indigo-600 text-indigo-700'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Sample Tables
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setBottomTab('review')}
                  className={`px-3 py-2 text-xs font-medium border-b-2 whitespace-nowrap ${
                    bottomTab === 'review'
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Submission Review
                </button>
              </div>

              {statusMessage && (
                <span className="text-xs text-slate-600 truncate max-w-[45%]">{statusMessage}</span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 text-xs space-y-3">
              {/* TAB 1: VISIBLE TEST RESULTS / SQL RESULT GRID / WEB PREVIEW */}
              {bottomTab === 'tests' && (
                <>
                  {problem.kind === 'web' && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-slate-600 font-medium">
                          Live Sandboxed Preview (evaluated at 375px / 768px / 1024px)
                        </span>
                        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-md">
                          {(
                            [
                              { w: 375, icon: Smartphone, label: '375px' },
                              { w: 768, icon: Tablet, label: '768px' },
                              { w: 1024, icon: Monitor, label: '1024px' },
                            ] as const
                          ).map((vp) => (
                            <button
                              key={vp.w}
                              type="button"
                              onClick={() => setPreviewWidth(vp.w)}
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono ${
                                previewWidth === vp.w
                                  ? 'bg-white text-slate-900 font-semibold shadow-sm'
                                  : 'text-slate-600'
                              }`}
                            >
                              <vp.icon className="w-3 h-3" />
                              {vp.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="border border-slate-200 rounded-lg bg-slate-100 p-2 overflow-x-auto">
                        <iframe
                          title="CodeLens Web Preview"
                          sandbox="allow-scripts"
                          srcDoc={buildPreviewHtml(webHtml, webCss, webJs)}
                          style={{ width: `${previewWidth}px`, maxWidth: '100%', height: '200px' }}
                          className="bg-white border border-slate-200 rounded mx-auto block"
                        />
                      </div>
                      {runResults && (
                        <div className="space-y-1.5">
                          {runResults.map((r: any) => (
                            <div
                              key={r.id}
                              className={`p-2 rounded-lg border flex items-start gap-2 ${
                                r.passed
                                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                                  : 'bg-red-50/70 border-red-200 text-red-900'
                              }`}
                            >
                              {r.passed ? (
                                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                              ) : (
                                <XCircle className="w-4 h-4 shrink-0 text-red-600" />
                              )}
                              <div>
                                <div className="font-semibold">{r.label}</div>
                                <div className="text-[11px] opacity-90">{r.detail}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {problem.kind === 'sql' && (
                    <div className="space-y-3">
                      {!sqlOutput ? (
                        <p className="text-slate-500">
                          Click <strong>Run</strong> to execute your SQL query against the primary SQLite dataset, or switch to <strong>Sample Tables</strong> to inspect the rows.
                        </p>
                      ) : sqlOutput.error ? (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg font-mono text-red-800">
                          {sqlOutput.error}
                        </div>
                      ) : (
                        <div className="overflow-x-auto border border-slate-200 rounded-lg">
                          <table className="w-full text-left border-collapse font-mono text-xs">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200">
                                {sqlOutput.columns.map((c, idx) => (
                                  <th key={idx} className="py-2 px-3 font-semibold text-slate-700">
                                    {c}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {sqlOutput.rows.length === 0 ? (
                                <tr>
                                  <td colSpan={Math.max(1, sqlOutput.columns.length)} className="py-3 px-3 text-slate-500">
                                    0 rows returned.
                                  </td>
                                </tr>
                              ) : (
                                sqlOutput.rows.map((row, rIdx) => (
                                  <tr key={rIdx}>
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx} className="py-1.5 px-3 text-slate-800">
                                        {cell === null ? <span className="text-slate-400 italic">NULL</span> : String(cell)}
                                      </td>
                                    ))}
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  {problem.kind === 'algorithm' && (
                    !runResults ? (
                      <div className="space-y-2">
                        <p className="text-slate-500">
                          Click <strong>Run</strong> (or Ctrl/Cmd + Enter) to execute visible test cases in the isolated browser Web Worker sandbox.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {problem.visibleTests.map((tc) => (
                            <div key={tc.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-mono">
                              <div className="text-slate-500 text-[11px]">{tc.label}</div>
                              <div className="text-slate-800 mt-0.5 truncate">
                                In: {JSON.stringify(tc.args.length === 1 ? tc.args[0] : tc.args)}
                              </div>
                              <div className="text-teal-700 truncate">
                                Exp: {JSON.stringify(tc.expected)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {runResults.map((r: any) => (
                          <div
                            key={r.id}
                            className={`p-3 rounded-lg border ${
                              r.passed
                                ? 'bg-emerald-50/60 border-emerald-200'
                                : 'bg-red-50/60 border-red-200'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                                {r.passed ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-red-600" />
                                )}
                                {r.label} — {r.passed ? 'Passed' : r.timedOut ? 'Timed Out' : r.error ? 'Error' : 'Failed'}
                              </span>
                              <span className="font-mono text-slate-500 tabular-nums">{r.runtimeMs}ms</span>
                            </div>
                            <div className="mt-1.5 font-mono space-y-0.5 text-[11px]">
                              <div>
                                <span className="text-slate-500">Input: </span>
                                {JSON.stringify(r.args?.length === 1 ? r.args[0] : r.args)}
                              </div>
                              <div>
                                <span className="text-slate-500">Expected: </span>
                                <span className="text-emerald-800">{JSON.stringify(r.expected)}</span>
                              </div>
                              {r.error ? (
                                <div className="text-red-700">Error: {r.error}</div>
                              ) : (
                                <div>
                                  <span className="text-slate-500">Actual: </span>
                                  <span className={r.passed ? 'text-emerald-800' : 'text-red-700 font-semibold'}>
                                    {JSON.stringify(r.actual)}
                                  </span>
                                </div>
                              )}
                              {r.logs?.length > 0 && (
                                <div className="text-slate-600 pt-1">
                                  Logs: {r.logs.join(' | ')}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </>
              )}

              {/* TAB 2: CUSTOM INPUT */}
              {bottomTab === 'custom' && problem.kind === 'algorithm' && (
                <div className="space-y-2.5">
                  <label className="block">
                    <span className="text-slate-700 font-medium">Custom JSON Input</span>
                    <textarea
                      rows={3}
                      value={customInputText}
                      onChange={(e) => setCustomInputText(e.target.value)}
                      className="mt-1 w-full font-mono text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-indigo-600"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={running || !isExecutable}
                    onClick={handleRunCustomInput}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-45 rounded-lg"
                  >
                    Run custom input
                  </button>
                  {customOutput && (
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 font-mono space-y-1">
                      {customOutput.error ? (
                        <div className="text-red-700">{customOutput.error}</div>
                      ) : (
                        <div className="text-slate-900">
                          Output: <span className="font-semibold text-teal-800">{customOutput.output}</span> ({customOutput.runtimeMs}ms)
                        </div>
                      )}
                      {customOutput.logs && customOutput.logs.length > 0 && (
                        <div className="text-slate-600">Console: {customOutput.logs.join('\n')}</div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: SQL SAMPLE TABLES */}
              {bottomTab === 'sql_schema' && problem.kind === 'sql' && (
                <div className="space-y-4">
                  <p className="text-slate-500">
                    Primary dataset preview below. Clicking <strong>Submit</strong> also evaluates your query against a hidden alternate dataset so hard-coded outputs fail.
                  </p>
                  {sqlTables.map((t) => (
                    <div key={t.tableName} className="space-y-1">
                      <div className="font-mono font-semibold text-slate-900">{t.tableName}</div>
                      <div className="overflow-x-auto border border-slate-200 rounded-lg">
                        <table className="w-full text-left border-collapse font-mono text-xs">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                              {t.columns.map((c) => (
                                <th key={c} className="py-1.5 px-2.5 text-slate-700">{c}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {t.rows.map((r, i) => (
                              <tr key={i}>
                                {r.map((cell, j) => (
                                  <td key={j} className="py-1.5 px-2.5 text-slate-800">
                                    {cell === null ? 'NULL' : String(cell)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 4: POST-SUBMISSION REVIEW & MISTAKE DIARY */}
              {bottomTab === 'review' && (
                !latestSubmission ? (
                  <p className="text-slate-500">
                    Submit your solution to receive authoritative test verdicts, Gemini complexity & optimization review, and Mistake Diary logging.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {/* Verdict Header */}
                    <div
                      className={`p-3.5 rounded-lg border flex flex-wrap items-center justify-between gap-2 ${
                        latestSubmission.verdict === 'Accepted'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-red-50 border-red-200 text-red-950'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold flex items-center gap-1.5">
                          {latestSubmission.verdict === 'Accepted' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-red-700" />
                          )}
                          {latestSubmission.verdict}
                        </div>
                        <div className="text-xs opacity-90 mt-0.5 font-mono tabular-nums">
                          Passed {latestSubmission.passedTests ?? latestSubmission.passed_tests}/
                          {latestSubmission.totalTests ?? latestSubmission.total_tests} evaluation cases ·{' '}
                          {latestSubmission.runtimeMs ?? latestSubmission.runtime_ms ?? 0}ms ·{' '}
                          {(latestSubmission.assistanceMode ?? latestSubmission.assistance_mode ?? 'independent').replace(/_/g, ' ')}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setDiaryOpen((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-slate-900 border border-slate-300 hover:bg-slate-50 rounded-lg"
                      >
                        <BookMarked className="w-3.5 h-3.5" />
                        {diaryOpen ? 'Hide Diary Form' : 'Save to Mistake Diary'}
                      </button>
                    </div>

                    {/* Failing Case Details + Replayable Illustrative Trace */}
                    {latestSubmission.verdict !== 'Accepted' && latestSubmission.failingCase && (
                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                        <div className="font-semibold text-slate-900">
                          Observed Failing Case: {latestSubmission.failingCase.label}
                        </div>
                        <div className="font-mono text-[11px] space-y-1">
                          <div><span className="text-slate-500">Input: </span>{latestSubmission.failingCase.inputDisplay}</div>
                          <div><span className="text-slate-500">Expected: </span><span className="text-emerald-800">{latestSubmission.failingCase.expectedDisplay}</span></div>
                          <div><span className="text-slate-500">Actual: </span><span className="text-red-700 font-semibold">{latestSubmission.failingCase.actualDisplay}</span></div>
                          {latestSubmission.failingCase.error && (
                            <div className="text-red-700">Error: {latestSubmission.failingCase.error}</div>
                          )}
                        </div>

                        {latestSubmission.aiReview?.kind === 'failed' && (
                          <div className="pt-2 border-t border-slate-200 space-y-2">
                            <div>
                              <span className="font-semibold text-indigo-800">Targeted Hint: </span>
                              <span className="text-slate-700">{latestSubmission.aiReview.targetedHint}</span>
                            </div>
                            {latestSubmission.aiReview.smallerReproInput && (
                              <div className="font-mono text-[11px] text-slate-700">
                                Smaller reproducing input: <strong>{latestSubmission.aiReview.smallerReproInput}</strong>
                              </div>
                            )}

                            {/* Interactive Variable Replay (clearly labeled illustrative trace) */}
                            {Array.isArray(latestSubmission.aiReview.illustrativeTrace) &&
                              latestSubmission.aiReview.illustrativeTrace.length > 0 && (
                                <div className="p-2.5 bg-white border border-slate-200 rounded-md space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="font-semibold text-slate-800">
                                      Variable Replay (Illustrative Trace — not captured at runtime)
                                    </span>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        disabled={traceReplayStep <= 0}
                                        onClick={() => setTraceReplayStep((s) => Math.max(0, s - 1))}
                                        className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded"
                                      >
                                        Prev
                                      </button>
                                      <span className="font-mono tabular-nums px-1">
                                        {traceReplayStep + 1}/{latestSubmission.aiReview.illustrativeTrace.length}
                                      </span>
                                      <button
                                        type="button"
                                        disabled={
                                          traceReplayStep >= latestSubmission.aiReview.illustrativeTrace.length - 1
                                        }
                                        onClick={() =>
                                          setTraceReplayStep((s) =>
                                            Math.min(latestSubmission.aiReview.illustrativeTrace.length - 1, s + 1)
                                          )
                                        }
                                        className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded"
                                      >
                                        Next
                                      </button>
                                    </div>
                                  </div>
                                  {(() => {
                                    const cur = latestSubmission.aiReview.illustrativeTrace[traceReplayStep];
                                    return cur ? (
                                      <div className="text-xs space-y-0.5">
                                        <div className="font-semibold text-slate-900">{cur.step}</div>
                                        <div className="font-mono text-indigo-800">{cur.state}</div>
                                        <div className="text-slate-600">{cur.note}</div>
                                      </div>
                                    ) : null;
                                  })()}
                                </div>
                              )}
                            <div className="text-slate-700">
                              <strong>Next action:</strong> {latestSubmission.aiReview.nextAction}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Accepted Gemini Code Review + Side-by-Side Comparison */}
                    {latestSubmission.verdict === 'Accepted' && latestSubmission.aiReview?.kind === 'accepted' && (
                      <div className="space-y-3">
                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                          <div className="font-semibold text-slate-900">Approach & Complexity Review</div>
                          <p className="text-slate-700">{latestSubmission.aiReview.approachExplanation}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                            <div className="bg-white border border-slate-200 rounded p-2">
                              <span className="text-slate-500">Time: </span>
                              <strong>{latestSubmission.aiReview.timeComplexity}</strong>
                            </div>
                            <div className="bg-white border border-slate-200 rounded p-2">
                              <span className="text-slate-500">Space: </span>
                              <strong>{latestSubmission.aiReview.spaceComplexity}</strong>
                            </div>
                          </div>
                          <p className="text-slate-600">{latestSubmission.aiReview.complexityReasoning}</p>
                          <div
                            className={`p-2 rounded text-xs font-medium ${
                              latestSubmission.aiReview.alreadyOptimal
                                ? 'bg-teal-50 text-teal-900 border border-teal-200'
                                : 'bg-indigo-50 text-indigo-900 border border-indigo-200'
                            }`}
                          >
                            {latestSubmission.aiReview.alreadyOptimal
                              ? 'Your solution is already optimal and suitable for production/interviews: '
                              : 'Optimization opportunity: '}
                            {latestSubmission.aiReview.optimalityNote}
                          </div>
                          {Array.isArray(latestSubmission.aiReview.edgeCasesHandled) && (
                            <div>
                              <span className="font-semibold text-slate-800">Edge cases handled: </span>
                              <span className="text-slate-600">
                                {latestSubmission.aiReview.edgeCasesHandled.join(' · ')}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Side-by-side comparison */}
                        <div className="border border-slate-200 rounded-lg overflow-hidden">
                          <div className="bg-slate-50 px-3 py-2 border-b border-slate-200">
                            <div className="font-semibold text-slate-900">Side-by-Side Comparison</div>
                            <div className="text-slate-600 mt-0.5">
                              <strong>What changed:</strong> {latestSubmission.aiReview.whatChanged}{' '}
                              <strong>Trade-off:</strong> {latestSubmission.aiReview.tradeOff}
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                            <div className="p-2.5 bg-[#0F172A] text-slate-100 overflow-x-auto">
                              <div className="text-[11px] text-slate-400 font-mono mb-1">Your Accepted Code</div>
                              <pre className="font-mono text-[11px] leading-5">{latestSubmission.code}</pre>
                            </div>
                            <div className="p-2.5 bg-[#0B1220] text-slate-100 overflow-x-auto">
                              <div className="text-[11px] text-teal-300 font-mono mb-1">Optimized Reference ({language})</div>
                              <pre className="font-mono text-[11px] leading-5">
                                {latestSubmission.aiReview.optimizedCode}
                              </pre>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {latestSubmission.aiReviewError && (
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900">
                        Gemini review unavailable: {latestSubmission.aiReviewError}
                      </div>
                    )}

                    {/* Inline Mistake Diary Save Form */}
                    {diaryOpen && (
                      <form onSubmit={handleSaveDiary} className="p-4 bg-white border border-indigo-200 rounded-lg space-y-3">
                        <div className="font-semibold text-slate-900">Record in Mistake Diary</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="block">
                            <span className="text-slate-600 font-medium">Entry type</span>
                            <select
                              value={diaryType}
                              onChange={(e) => setDiaryType(e.target.value as 'mistake' | 'optimization')}
                              className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded-md bg-white"
                            >
                              <option value="mistake">Mistake (bug / failed case)</option>
                              <option value="optimization">Optimization opportunity (correct code)</option>
                            </select>
                          </label>
                          <label className="block">
                            <span className="text-slate-600 font-medium">Bug / skill category</span>
                            <select
                              value={diaryCategory}
                              onChange={(e) => setDiaryCategory(e.target.value as BugCategory)}
                              className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded-md bg-white"
                            >
                              {Object.entries(BUG_CATEGORY_LABELS).map(([k, label]) => (
                                <option key={k} value={k}>{label}</option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="block">
                            <span className="text-slate-600 font-medium">Triggering input</span>
                            <input
                              type="text"
                              value={diaryInput}
                              onChange={(e) => setDiaryInput(e.target.value)}
                              placeholder="e.g. [5, 5, 3]"
                              className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded-md font-mono"
                            />
                          </label>
                          <label className="block">
                            <span className="text-slate-600 font-medium">Observed behavior</span>
                            <input
                              type="text"
                              value={diaryObserved}
                              onChange={(e) => setDiaryObserved(e.target.value)}
                              placeholder="e.g. Returned 5 instead of 3"
                              className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded-md"
                            />
                          </label>
                        </div>
                        <label className="block">
                          <span className="text-slate-600 font-medium">Root cause explanation</span>
                          <textarea
                            rows={2}
                            value={diaryExplanation}
                            onChange={(e) => setDiaryExplanation(e.target.value)}
                            placeholder="Why did the bug happen?"
                            className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded-md"
                          />
                        </label>
                        <label className="block">
                          <span className="text-slate-600 font-medium">Eventual fix</span>
                          <input
                            type="text"
                            value={diaryFix}
                            onChange={(e) => setDiaryFix(e.target.value)}
                            placeholder="What invariant or guard fixed it?"
                            className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded-md"
                          />
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="submit"
                            disabled={savingDiary}
                            className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                          >
                            {savingDiary ? 'Saving...' : 'Save diary entry & get follow-up'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDiaryOpen(false)}
                            className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Follow-up Recommendation Card (from Mistake Diary or Accepted Submission) */}
                    {(savedDiaryFollowUp || (latestSubmission.verdict === 'Accepted' && latestSubmission.followUp)) && (() => {
                      const fu = savedDiaryFollowUp ?? latestSubmission.followUp!;
                      return (
                        <div className="p-3.5 bg-teal-50 border border-teal-200 rounded-lg flex flex-wrap items-center justify-between gap-3">
                          <div className="max-w-lg">
                            <div className="text-[11px] font-semibold text-teal-800">
                              {savedDiaryFollowUp
                                ? 'Mistake saved · Recommended follow-up chosen for this mistake'
                                : 'Recommended next question'}
                            </div>
                            <div className="text-sm font-bold text-slate-900 mt-0.5">
                              {fu.title} ({fu.difficulty} · {fu.topic})
                            </div>
                            <p className="text-xs text-slate-700 mt-0.5">{fu.reason}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenProblem(fu.slug)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap"
                          >
                            Practice follow-up
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        {/* RIGHT PANEL: Collapsible Gemini Live Coach */}
        {coachOpen && (
          <div
            className={`${
              mobilePanel === 'coach' ? 'flex' : 'hidden lg:flex'
            } flex-col lg:col-span-3 lg:h-[calc(100vh-148px)]`}
          >
            <CoachPanel
              problemSlug={problem.slug}
              language={language}
              code={
                problem.kind === 'web'
                  ? `/* HTML */\n${webHtml}\n/* CSS */\n${webCss}\n/* JS */\n${webJs}`
                  : code
              }
              selectedLineNumber={selectedLine}
              selectedLineText={selectedLineText}
              syntaxWarning={syntaxWarning}
              lastExecution={coachExecutionContext}
              disabledInRankedMode={Boolean(isRankedMode)}
              onHintUsed={(_lvl, summary) => {
                setHintsUsedCount((c) => c + 1);
                setLastHintSummary(summary);
              }}
              onCollapse={() => setCoachOpen(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
