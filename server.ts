import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { createServer as createViteServer } from 'vite';
import {
  db,
  GUEST_USER_ID,
  createSession,
  hashPassword,
  resolveUserFromAuthHeader,
  verifyPassword,
} from './server/db.ts';
import type { UserRow } from './server/db.ts';
import {
  ALL_PROBLEMS,
  PROBLEM_BY_SLUG,
  validateAlgorithmOutput,
  validateSqlDatasetResult,
} from './server/problems.ts';
import { CONTEST_EVENTS } from './server/contests.ts';
import { buildDashboardData, buildStudyPlan } from './server/recommendations.ts';
import { generateSubmissionReview, runCoachAssist } from './server/gemini.ts';
import type { PublicProblemDetail, PublicProblemSummary } from './server/types.ts';

const app = express();
app.use(express.json({ limit: '1mb' }));

// ============================================================================
// AUTH & PROFILE ROUTES
// ============================================================================
app.get('/api/me', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  res.json({
    id: user.id,
    handle: user.handle,
    displayName: user.display_name,
    email: user.email,
    isGuest: user.is_guest === 1,
    goal: user.goal,
    preferredLanguage: user.preferred_language,
    level: user.level,
    dailyMinutes: user.daily_minutes,
    onboardingCompleted: user.onboarding_completed === 1,
    weeklyGoal: user.weekly_goal,
    remindersEnabled: user.reminders_enabled === 1,
    reminderTime: user.reminder_time,
  });
});

app.post('/api/auth/register', (req, res) => {
  const { displayName, email, password, goal, preferredLanguage, level, dailyMinutes } = req.body ?? {};
  if (typeof displayName !== 'string' || displayName.trim().length < 2) {
    res.status(400).json({ error: 'Display name must be at least 2 characters.' });
    return;
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters.' });
    return;
  }
  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const userId = 'usr_' + crypto.randomBytes(10).toString('hex');
  const baseHandle = displayName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 16) || 'student';
  const handle = `${baseHandle}_${crypto.randomBytes(2).toString('hex')}`;

  db.prepare(
    `INSERT INTO users (id, handle, display_name, email, password_hash, is_guest, goal, preferred_language, level, daily_minutes, onboarding_completed, weekly_goal, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, 1, 5, ?)`
  ).run(
    userId,
    handle,
    displayName.trim(),
    normalizedEmail,
    hashPassword(password),
    typeof goal === 'string' && goal ? goal : 'Coding Interview Prep',
    typeof preferredLanguage === 'string' && preferredLanguage ? preferredLanguage : 'javascript',
    typeof level === 'string' && level ? level : 'Intermediate',
    typeof dailyMinutes === 'number' && dailyMinutes >= 10 ? Math.min(240, dailyMinutes) : 30,
    new Date().toISOString()
  );

  const token = createSession(userId);
  const created = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as UserRow;
  res.status(201).json({
    token,
    user: {
      id: created.id,
      handle: created.handle,
      displayName: created.display_name,
      email: created.email,
      isGuest: false,
    },
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }
  const user = db
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(email.trim().toLowerCase()) as (UserRow & { password_hash: string | null }) | undefined;
  if (!user || !user.password_hash || !verifyPassword(password, user.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  const token = createSession(user.id);
  res.json({
    token,
    user: {
      id: user.id,
      handle: user.handle,
      displayName: user.display_name,
      email: user.email,
      isGuest: false,
    },
  });
});

app.post('/api/auth/logout', (req, res) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(auth.slice(7).trim());
  }
  res.json({ ok: true });
});

app.put('/api/profile', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const {
    displayName,
    goal,
    preferredLanguage,
    level,
    dailyMinutes,
    weeklyGoal,
    remindersEnabled,
    reminderTime,
    onboardingCompleted,
  } = req.body ?? {};

  db.prepare(
    `UPDATE users SET
      display_name = COALESCE(?, display_name),
      goal = COALESCE(?, goal),
      preferred_language = COALESCE(?, preferred_language),
      level = COALESCE(?, level),
      daily_minutes = COALESCE(?, daily_minutes),
      weekly_goal = COALESCE(?, weekly_goal),
      reminders_enabled = COALESCE(?, reminders_enabled),
      reminder_time = COALESCE(?, reminder_time),
      onboarding_completed = COALESCE(?, onboarding_completed)
     WHERE id = ?`
  ).run(
    typeof displayName === 'string' && displayName.trim() ? displayName.trim() : null,
    typeof goal === 'string' && goal.trim() ? goal.trim() : null,
    typeof preferredLanguage === 'string' && preferredLanguage.trim() ? preferredLanguage.trim() : null,
    typeof level === 'string' && level.trim() ? level.trim() : null,
    typeof dailyMinutes === 'number' && dailyMinutes >= 10 ? Math.min(240, Math.round(dailyMinutes)) : null,
    typeof weeklyGoal === 'number' && weeklyGoal >= 1 ? Math.min(42, Math.round(weeklyGoal)) : null,
    typeof remindersEnabled === 'boolean' ? (remindersEnabled ? 1 : 0) : null,
    typeof reminderTime === 'string' && /^\d{2}:\d{2}$/.test(reminderTime) ? reminderTime : null,
    typeof onboardingCompleted === 'boolean' ? (onboardingCompleted ? 1 : 0) : null,
    user.id
  );

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id) as UserRow;
  res.json(buildDashboardData(updated));
});

// ============================================================================
// DASHBOARD & STUDY PLANNER ROUTES
// ============================================================================
app.get('/api/dashboard', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  res.json(buildDashboardData(user));
});

app.get('/api/planner', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  res.json(buildStudyPlan(user));
});

// ============================================================================
// PRACTICE LIBRARY (42 PROBLEMS) — HIDDEN TESTS & EDITORIALS KEPT SERVER-SIDE
// ============================================================================
app.get('/api/problems', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const progressRows = db
    .prepare('SELECT * FROM problem_progress WHERE user_id = ?')
    .all(user.id) as Array<{
    problem_slug: string;
    status: 'not_started' | 'attempted' | 'solved' | 'needs_revision';
    best_assistance: 'independent' | 'hint_assisted' | 'solution_revealed' | null;
    attempts_count: number;
  }>;
  const progMap = new Map(progressRows.map((p) => [p.problem_slug, p]));

  const summaries: PublicProblemSummary[] = ALL_PROBLEMS.map((p) => {
    const prog = progMap.get(p.slug);
    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      category: p.category,
      topic: p.topic,
      difficulty: p.difficulty,
      estimatedMinutes: p.estimatedMinutes,
      kind: p.kind,
      supportedLanguages: p.supportedLanguages,
      executableLanguages: p.executableLanguages,
      status: prog?.status ?? 'not_started',
      bestAssistance: prog?.best_assistance ?? null,
      attemptsCount: prog?.attempts_count ?? 0,
      isFeaturedDemo: p.slug === 'second-distinct-maximum',
    };
  });

  res.json({ total: summaries.length, problems: summaries });
});

app.get('/api/problems/:slug', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const problem = PROBLEM_BY_SLUG.get(req.params.slug);
  if (!problem) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }

  const prog = db
    .prepare('SELECT * FROM problem_progress WHERE user_id = ? AND problem_slug = ?')
    .get(user.id, problem.slug) as
    | {
        status: 'not_started' | 'attempted' | 'solved' | 'needs_revision';
        best_assistance: 'independent' | 'hint_assisted' | 'solution_revealed' | null;
        attempts_count: number;
        solution_revealed: number;
      }
    | undefined;

  const editorialUnlocked = prog?.status === 'solved' || prog?.solution_revealed === 1;

  const visibleTests = (problem.tests ?? []).filter((t) => !t.hidden);
  const totalTestCount =
    problem.kind === 'algorithm'
      ? (problem.tests ?? []).length
      : problem.kind === 'sql'
      ? (problem.sqlDatasets ?? []).length
      : (problem.webChecks ?? []).length;
  const hiddenTestCount =
    problem.kind === 'algorithm'
      ? (problem.tests ?? []).filter((t) => t.hidden).length
      : problem.kind === 'sql'
      ? (problem.sqlDatasets ?? []).filter((d) => d.hidden).length
      : (problem.webChecks ?? []).filter((c) => c.hidden).length;

  const primarySql = problem.sqlDatasets?.[0];

  const { tests: _t, sqlDatasets: _s, editorial, ...rest } = problem;

  const detail: PublicProblemDetail = {
    ...rest,
    visibleTests,
    totalTestCount,
    hiddenTestCount,
    visibleSqlDataset: primarySql
      ? {
          id: primarySql.id,
          label: primarySql.label,
          setupSql: primarySql.setupSql,
          expectedColumns: primarySql.expectedColumns,
          previewRowCount: primarySql.expectedRows.length,
        }
      : undefined,
    sqlDatasetCount: problem.sqlDatasets?.length,
    editorialUnlocked,
    editorial: editorialUnlocked ? editorial : undefined,
    status: prog?.status ?? 'not_started',
    bestAssistance: prog?.best_assistance ?? null,
    attemptsCount: prog?.attempts_count ?? 0,
    solutionRevealed: prog?.solution_revealed === 1,
  };

  // Load saved drafts & past submissions for this problem
  const drafts = db
    .prepare('SELECT language, code, web_html, web_css, web_js, updated_at FROM drafts WHERE user_id = ? AND problem_slug = ?')
    .all(user.id, problem.slug);

  const submissions = db
    .prepare(
      `SELECT id, language, code, verdict, passed_tests, total_tests, runtime_ms, hints_used,
              solution_revealed, assistance_mode, contest_id, contest_mode, paste_restricted,
              failing_case_json, ai_review_json, created_at
       FROM submissions
       WHERE user_id = ? AND problem_slug = ? AND is_demo = 0
       ORDER BY created_at DESC LIMIT 20`
    )
    .all(user.id, problem.slug)
    .map((row: any) => ({
      ...row,
      failingCase: row.failing_case_json ? JSON.parse(row.failing_case_json) : null,
      aiReview: row.ai_review_json ? JSON.parse(row.ai_review_json) : null,
    }));

  res.json({ problem: detail, drafts, submissions });
});

// Explicit "End attempt and reveal solution" — records solution_revealed = 1
app.post('/api/problems/:slug/reveal', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const problem = PROBLEM_BY_SLUG.get(req.params.slug);
  if (!problem) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }

  const now = new Date().toISOString();
  const existing = db
    .prepare('SELECT * FROM problem_progress WHERE user_id = ? AND problem_slug = ?')
    .get(user.id, problem.slug) as any;

  if (!existing) {
    db.prepare(
      `INSERT INTO problem_progress
        (user_id, problem_slug, status, best_assistance, attempts_count, hints_used_count, solution_revealed, needs_revision, last_attempted_at)
       VALUES (?, ?, 'needs_revision', 'solution_revealed', 0, 0, 1, 1, ?)`
    ).run(user.id, problem.slug, now);
  } else {
    db.prepare(
      `UPDATE problem_progress
       SET solution_revealed = 1,
           needs_revision = CASE WHEN status != 'solved' THEN 1 ELSE needs_revision END,
           best_assistance = COALESCE(best_assistance, 'solution_revealed'),
           last_attempted_at = ?
       WHERE user_id = ? AND problem_slug = ?`
    ).run(now, user.id, problem.slug);
  }

  res.json({ editorial: problem.editorial, solutionRevealed: true });
});

// ============================================================================
// DRAFTS PERSISTENCE
// ============================================================================
app.put('/api/drafts/:slug', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const problem = PROBLEM_BY_SLUG.get(req.params.slug);
  if (!problem) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }
  const { language, code = '', webHtml = '', webCss = '', webJs = '' } = req.body ?? {};
  if (typeof language !== 'string' || !language) {
    res.status(400).json({ error: 'Language is required.' });
    return;
  }
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO drafts (user_id, problem_slug, language, code, web_html, web_css, web_js, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, problem_slug, language) DO UPDATE SET
       code = excluded.code,
       web_html = excluded.web_html,
       web_css = excluded.web_css,
       web_js = excluded.web_js,
       updated_at = excluded.updated_at`
  ).run(user.id, problem.slug, language, String(code), String(webHtml), String(webCss), String(webJs), now);

  res.json({ saved: true, updatedAt: now });
});

// ============================================================================
// SERVER-COORDINATED EVALUATION & AUTHORITATIVE SUBMISSION GRADING
// Never runs student code inside Node.js! Expected outputs & custom validators
// stay strictly on the server; evaluation inputs are sent only dynamically on Submit.
// ============================================================================
app.post('/api/evaluate/prepare', (req, res) => {
  const { problemSlug } = req.body ?? {};
  const problem = PROBLEM_BY_SLUG.get(String(problemSlug ?? ''));
  if (!problem) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }

  if (problem.kind === 'algorithm') {
    // Strip expected outputs! Client Web Worker only executes inputs and returns actual outputs.
    res.json({
      kind: 'algorithm',
      functionName: problem.functionName,
      harnessType: problem.harnessType ?? 'standard',
      cases: (problem.tests ?? []).map((t) => ({
        id: t.id,
        label: t.label,
        args: t.args,
        hidden: Boolean(t.hidden),
      })),
    });
    return;
  }

  if (problem.kind === 'sql') {
    res.json({
      kind: 'sql',
      datasets: (problem.sqlDatasets ?? []).map((d) => ({
        id: d.id,
        label: d.label,
        setupSql: d.setupSql,
        hidden: Boolean(d.hidden),
      })),
    });
    return;
  }

  res.json({
    kind: 'web',
    checks: problem.webChecks ?? [],
  });
});

app.post('/api/submissions', async (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const {
    problemSlug,
    language,
    code,
    hintsUsed = 0,
    contestId = null,
    contestMode = null,
    pasteRestricted = false,
    executionResults = [],
    runtimeMs = 0,
  } = req.body ?? {};

  const problem = PROBLEM_BY_SLUG.get(String(problemSlug ?? ''));
  if (!problem) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }
  if (typeof language !== 'string' || !problem.executableLanguages.includes(language as any)) {
    res.status(400).json({
      error: `Execution runner is not enabled for ${language} on this task. Use ${problem.executableLanguages.join(' or ')} to submit executable runs.`,
    });
    return;
  }
  if (!Array.isArray(executionResults)) {
    res.status(400).json({ error: 'Missing execution results from isolated sandbox.' });
    return;
  }

  const isRankedContest = contestMode === 'ranked';
  let passedTests = 0;
  let totalTests = 0;
  let verdict: 'Accepted' | 'Wrong Answer' | 'Runtime Error' | 'Time Limit Exceeded' = 'Accepted';
  let failingCase: {
    id: string;
    label: string;
    inputDisplay: string;
    expectedDisplay: string;
    actualDisplay: string;
    error?: string;
    hidden?: boolean;
    reason?: string;
  } | null = null;
  const detailedResults: Array<{
    id: string;
    label: string;
    passed: boolean;
    hidden: boolean;
    inputDisplay?: string;
    expectedDisplay?: string;
    actualDisplay?: string;
    error?: string;
    runtimeMs?: number;
  }> = [];

  if (problem.kind === 'algorithm') {
    const tests = problem.tests ?? [];
    totalTests = tests.length;
    const resultById = new Map<string, any>(executionResults.map((r: any) => [String(r.id), r]));

    for (const tc of tests) {
      const r = resultById.get(tc.id);
      if (!r) {
        if (verdict === 'Accepted') verdict = 'Runtime Error';
        const fc = {
          id: tc.id,
          label: tc.label,
          inputDisplay: isRankedContest && tc.hidden ? '[Hidden Ranked Input]' : JSON.stringify(tc.args),
          expectedDisplay: isRankedContest && tc.hidden ? '[Hidden]' : JSON.stringify(tc.expected),
          actualDisplay: 'No output returned',
          error: 'Test case was not executed.',
          hidden: Boolean(tc.hidden),
        };
        if (!failingCase) failingCase = fc;
        detailedResults.push({ id: tc.id, label: tc.label, passed: false, hidden: Boolean(tc.hidden), error: fc.error });
        continue;
      }

      if (r.timedOut) {
        if (verdict === 'Accepted') verdict = 'Time Limit Exceeded';
        const fc = {
          id: tc.id,
          label: tc.label,
          inputDisplay: isRankedContest && tc.hidden ? '[Hidden Ranked Input]' : formatArgsPreview(tc.args),
          expectedDisplay: isRankedContest && tc.hidden ? '[Hidden]' : JSON.stringify(tc.expected),
          actualDisplay: 'Timed out (> 2000ms)',
          error: r.error || 'Execution exceeded 2000ms limit (possible infinite loop or slow complexity).',
          hidden: Boolean(tc.hidden),
        };
        if (!failingCase) failingCase = fc;
        detailedResults.push({
          id: tc.id,
          label: tc.label,
          passed: false,
          hidden: Boolean(tc.hidden),
          inputDisplay: fc.inputDisplay,
          expectedDisplay: fc.expectedDisplay,
          actualDisplay: fc.actualDisplay,
          error: fc.error,
          runtimeMs: r.runtimeMs,
        });
        continue;
      }

      if (r.error) {
        if (verdict === 'Accepted') verdict = 'Runtime Error';
        const fc = {
          id: tc.id,
          label: tc.label,
          inputDisplay: isRankedContest && tc.hidden ? '[Hidden Ranked Input]' : formatArgsPreview(tc.args),
          expectedDisplay: isRankedContest && tc.hidden ? '[Hidden]' : JSON.stringify(tc.expected),
          actualDisplay: 'Runtime Error',
          error: String(r.error),
          hidden: Boolean(tc.hidden),
        };
        if (!failingCase) failingCase = fc;
        detailedResults.push({
          id: tc.id,
          label: tc.label,
          passed: false,
          hidden: Boolean(tc.hidden),
          inputDisplay: fc.inputDisplay,
          error: fc.error,
          runtimeMs: r.runtimeMs,
        });
        continue;
      }

      const check = validateAlgorithmOutput(problem, tc, r.actual);
      if (check.passed) {
        passedTests++;
        detailedResults.push({
          id: tc.id,
          label: tc.label,
          passed: true,
          hidden: Boolean(tc.hidden),
          inputDisplay: tc.hidden ? undefined : formatArgsPreview(tc.args),
          expectedDisplay: tc.hidden ? undefined : JSON.stringify(tc.expected),
          actualDisplay: tc.hidden ? undefined : JSON.stringify(r.actual),
          runtimeMs: r.runtimeMs,
        });
      } else {
        if (verdict === 'Accepted') verdict = 'Wrong Answer';
        const fc = {
          id: tc.id,
          label: tc.label,
          inputDisplay: isRankedContest && tc.hidden ? '[Hidden Ranked Input]' : formatArgsPreview(tc.args),
          expectedDisplay: isRankedContest && tc.hidden ? '[Hidden]' : JSON.stringify(tc.expected),
          actualDisplay: JSON.stringify(r.actual),
          hidden: Boolean(tc.hidden),
          reason: check.reason,
        };
        if (!failingCase) failingCase = fc;
        detailedResults.push({
          id: tc.id,
          label: tc.label,
          passed: false,
          hidden: Boolean(tc.hidden),
          inputDisplay: fc.inputDisplay,
          expectedDisplay: fc.expectedDisplay,
          actualDisplay: fc.actualDisplay,
          error: check.reason,
          runtimeMs: r.runtimeMs,
        });
      }
    }
  } else if (problem.kind === 'sql') {
    const datasets = problem.sqlDatasets ?? [];
    totalTests = datasets.length;
    const resultById = new Map<string, any>(executionResults.map((r: any) => [String(r.id), r]));

    for (const ds of datasets) {
      const r = resultById.get(ds.id);
      if (!r || r.error) {
        if (verdict === 'Accepted') verdict = 'Runtime Error';
        const fc = {
          id: ds.id,
          label: ds.label,
          inputDisplay: ds.hidden && isRankedContest ? '[Hidden Alternate Dataset]' : ds.label,
          expectedDisplay: ds.hidden && isRankedContest ? '[Hidden]' : JSON.stringify(ds.expectedRows),
          actualDisplay: 'SQL Error',
          error: r?.error ?? 'Query failed to execute.',
          hidden: Boolean(ds.hidden),
        };
        if (!failingCase) failingCase = fc;
        detailedResults.push({ id: ds.id, label: ds.label, passed: false, hidden: Boolean(ds.hidden), error: fc.error });
        continue;
      }

      const check = validateSqlDatasetResult(ds, r.columns ?? [], r.rows ?? []);
      if (check.passed) {
        passedTests++;
        detailedResults.push({ id: ds.id, label: ds.label, passed: true, hidden: Boolean(ds.hidden) });
      } else {
        if (verdict === 'Accepted') verdict = 'Wrong Answer';
        const fc = {
          id: ds.id,
          label: ds.label,
          inputDisplay: ds.label,
          expectedDisplay: ds.hidden && isRankedContest ? '[Hidden]' : `${ds.expectedColumns.join(' | ')} -> ${JSON.stringify(ds.expectedRows)}`,
          actualDisplay: `${(r.columns ?? []).join(' | ')} -> ${JSON.stringify(r.rows ?? [])}`,
          error: check.reason,
          hidden: Boolean(ds.hidden),
        };
        if (!failingCase) failingCase = fc;
        detailedResults.push({
          id: ds.id,
          label: ds.label,
          passed: false,
          hidden: Boolean(ds.hidden),
          expectedDisplay: fc.expectedDisplay,
          actualDisplay: fc.actualDisplay,
          error: check.reason,
        });
      }
    }
  } else {
    // Web Development checks from sandboxed iframe evaluator
    const checks = problem.webChecks ?? [];
    totalTests = checks.length;
    const resultById = new Map<string, any>(executionResults.map((r: any) => [String(r.id), r]));
    for (const chk of checks) {
      const r = resultById.get(chk.id);
      if (r && r.passed) {
        passedTests++;
        detailedResults.push({ id: chk.id, label: chk.label, passed: true, hidden: Boolean(chk.hidden), actualDisplay: r.detail });
      } else {
        if (verdict === 'Accepted') verdict = 'Wrong Answer';
        const fc = {
          id: chk.id,
          label: chk.label,
          inputDisplay: chk.viewportWidth ? `Viewport ${chk.viewportWidth}px` : chk.description,
          expectedDisplay: chk.label,
          actualDisplay: r?.detail ?? 'Check did not pass.',
          error: r?.error,
          hidden: Boolean(chk.hidden),
        };
        if (!failingCase) failingCase = fc;
        detailedResults.push({
          id: chk.id,
          label: chk.label,
          passed: false,
          hidden: Boolean(chk.hidden),
          actualDisplay: fc.actualDisplay,
          error: fc.error,
        });
      }
    }
  }

  // Determine honest assistance attribution (Independent vs Hint-Assisted vs Solution Revealed)
  const existingProg = db
    .prepare('SELECT * FROM problem_progress WHERE user_id = ? AND problem_slug = ?')
    .get(user.id, problem.slug) as any;

  const alreadyRevealed = existingProg?.solution_revealed === 1;
  const numericHints = Math.max(0, Number(hintsUsed) || 0);
  const assistanceMode: 'independent' | 'hint_assisted' | 'solution_revealed' = alreadyRevealed
    ? 'solution_revealed'
    : numericHints > 0
    ? 'hint_assisted'
    : 'independent';

  // Generate Gemini post-submission review (disabled only in Ranked mode if contest disables assistance)
  let aiReview: any = null;
  let aiReviewError: string | null = null;
  if (!isRankedContest) {
    try {
      aiReview = await generateSubmissionReview({
        problem,
        language,
        code: String(code ?? ''),
        verdict,
        passedTests,
        totalTests,
        failingCase,
        allProblemCatalog: ALL_PROBLEMS.map((p) => ({
          slug: p.slug,
          title: p.title,
          topic: p.topic,
          difficulty: p.difficulty,
        })),
      });
    } catch (err: any) {
      aiReviewError = err?.message ?? 'Gemini review is currently unavailable.';
    }
  }

  const now = new Date().toISOString();
  const submissionId = 'sub_' + crypto.randomBytes(8).toString('hex');

  db.prepare(
    `INSERT INTO submissions
      (id, user_id, problem_slug, language, code, verdict, passed_tests, total_tests, runtime_ms,
       hints_used, solution_revealed, assistance_mode, contest_id, contest_mode, paste_restricted,
       failing_case_json, ai_review_json, is_demo, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
  ).run(
    submissionId,
    user.id,
    problem.slug,
    language,
    String(code ?? ''),
    verdict,
    passedTests,
    totalTests,
    Math.round(Number(runtimeMs) || 0),
    numericHints,
    alreadyRevealed ? 1 : 0,
    assistanceMode,
    contestId ? String(contestId) : null,
    contestMode ? String(contestMode) : null,
    pasteRestricted ? 1 : 0,
    failingCase ? JSON.stringify(failingCase) : null,
    aiReview ? JSON.stringify(aiReview) : null,
    now
  );

  // Update unique problem_progress WITHOUT inflating unique solved counts on repeat submissions!
  if (!existingProg) {
    db.prepare(
      `INSERT INTO problem_progress
        (user_id, problem_slug, status, best_assistance, attempts_count, hints_used_count,
         solution_revealed, needs_revision, first_solved_at, last_attempted_at)
       VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?)`
    ).run(
      user.id,
      problem.slug,
      verdict === 'Accepted' ? 'solved' : 'attempted',
      verdict === 'Accepted' ? assistanceMode : null,
      numericHints,
      alreadyRevealed ? 1 : 0,
      verdict === 'Accepted' && assistanceMode !== 'independent' ? 1 : 0,
      verdict === 'Accepted' ? now : null,
      now
    );
  } else {
    const wasAlreadySolved = existingProg.status === 'solved';
    const nextStatus = verdict === 'Accepted' || wasAlreadySolved ? 'solved' : 'attempted';
    // Upgrade assistance only if the student later completes a clean independent retry
    let nextBestAssistance = existingProg.best_assistance;
    if (verdict === 'Accepted') {
      if (!wasAlreadySolved) {
        nextBestAssistance = assistanceMode;
      } else if (assistanceMode === 'independent' && existingProg.best_assistance !== 'independent') {
        nextBestAssistance = 'independent';
      }
    }
    const nextNeedsRevision =
      verdict === 'Accepted' && assistanceMode === 'independent'
        ? 0
        : verdict === 'Accepted' && assistanceMode !== 'independent'
        ? 1
        : existingProg.needs_revision;

    db.prepare(
      `UPDATE problem_progress
       SET status = ?,
           best_assistance = ?,
           attempts_count = attempts_count + 1,
           hints_used_count = hints_used_count + ?,
           needs_revision = ?,
           first_solved_at = COALESCE(first_solved_at, ?),
           last_attempted_at = ?
       WHERE user_id = ? AND problem_slug = ?`
    ).run(
      nextStatus,
      nextBestAssistance,
      numericHints,
      nextNeedsRevision,
      verdict === 'Accepted' ? now : null,
      now,
      user.id,
      problem.slug
    );
  }

  // If Accepted on a follow-up problem linked to an open Mistake Diary entry, mark that weakness as IMPROVED!
  if (verdict === 'Accepted') {
    db.prepare(
      `UPDATE mistake_diary
       SET status = 'improved', updated_at = ?
       WHERE user_id = ? AND followup_problem_slug = ? AND status != 'improved'`
    ).run(now, user.id, problem.slug);
  }

  // If part of an active contest attempt, update contest score cleanly
  if (contestId && verdict === 'Accepted') {
    const activeAttempt = db
      .prepare(
        `SELECT * FROM contest_attempts
         WHERE user_id = ? AND contest_id = ? AND submitted_at IS NULL
         ORDER BY started_at DESC LIMIT 1`
      )
      .get(user.id, String(contestId)) as any;
    if (activeAttempt) {
      const solvedSlugs: string[] = JSON.parse(activeAttempt.solved_slugs_json || '[]');
      if (!solvedSlugs.includes(problem.slug)) {
        solvedSlugs.push(problem.slug);
        const newScore = solvedSlugs.length * 100;
        db.prepare(
          'UPDATE contest_attempts SET solved_slugs_json = ?, score = ? WHERE id = ?'
        ).run(JSON.stringify(solvedSlugs), newScore, activeAttempt.id);
      }
    }
  }

  const followUpSlug =
    (aiReview?.followUpSlug && PROBLEM_BY_SLUG.has(aiReview.followUpSlug)
      ? aiReview.followUpSlug
      : problem.recommendedFollowUpSlug) ?? null;
  const followUpProb = followUpSlug ? PROBLEM_BY_SLUG.get(followUpSlug) : null;

  res.status(201).json({
    submission: {
      id: submissionId,
      problemSlug: problem.slug,
      language,
      verdict,
      passedTests,
      totalTests,
      runtimeMs: Math.round(Number(runtimeMs) || 0),
      assistanceMode,
      failingCase,
      detailedResults,
      aiReview,
      aiReviewError,
      editorialUnlocked: verdict === 'Accepted' || alreadyRevealed,
      editorial: verdict === 'Accepted' || alreadyRevealed ? problem.editorial : undefined,
      followUp: followUpProb
        ? {
            slug: followUpProb.slug,
            title: followUpProb.title,
            topic: followUpProb.topic,
            difficulty: followUpProb.difficulty,
            reason:
              aiReview?.followUpReason ||
              problem.recommendedFollowUpReason ||
              `Reinforces ${followUpProb.topic}.`,
          }
        : null,
      createdAt: now,
    },
  });
});

function formatArgsPreview(args: unknown[]): string {
  const s = JSON.stringify(args.length === 1 ? args[0] : args);
  return s.length > 140 ? s.slice(0, 140) + '…' : s;
}

// ============================================================================
// GEMINI LIVE COACH ROUTE
// ============================================================================
app.post('/api/coach/assist', async (req, res) => {
  const {
    problemSlug,
    mode,
    language,
    code,
    hintLevel,
    selectedLineNumber,
    selectedLineText,
    customMessage,
    lastExecution,
    contestMode,
  } = req.body ?? {};

  if (contestMode === 'ranked') {
    res.status(403).json({
      error: 'Gemini Live Coach is disabled during Ranked Contest mode.',
    });
    return;
  }

  const problem = PROBLEM_BY_SLUG.get(String(problemSlug ?? ''));
  if (!problem) {
    res.status(404).json({ error: 'Problem not found.' });
    return;
  }

  try {
    const result = await runCoachAssist({
      problem,
      mode: mode ?? 'hint',
      language: String(language ?? 'javascript'),
      code: String(code ?? ''),
      hintLevel: Number(hintLevel ?? 1),
      selectedLineNumber: selectedLineNumber ? Number(selectedLineNumber) : undefined,
      selectedLineText: selectedLineText ? String(selectedLineText) : undefined,
      customMessage: customMessage ? String(customMessage) : undefined,
      lastExecution: lastExecution ?? null,
    });
    res.json(result);
  } catch (err: any) {
    const status = err?.status === 429 ? 429 : err?.status === 403 ? 403 : 502;
    res.status(status).json({
      error:
        err?.message ||
        'Gemini Live Coach could not respond. Check that GEMINI_API_KEY is configured in Settings > Secrets.',
    });
  }
});

// ============================================================================
// MISTAKE DIARY ROUTES
// ============================================================================
app.get('/api/diary', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const rows = db
    .prepare('SELECT * FROM mistake_diary WHERE user_id = ? ORDER BY created_at DESC')
    .all(user.id) as any[];

  const enriched = rows.map((r) => {
    const prob = PROBLEM_BY_SLUG.get(r.problem_slug);
    const followProb = r.followup_problem_slug ? PROBLEM_BY_SLUG.get(r.followup_problem_slug) : null;
    return {
      id: r.id,
      problemSlug: r.problem_slug,
      problemTitle: prob?.title ?? r.problem_slug,
      problemTopic: prob?.topic ?? '',
      submissionId: r.submission_id,
      entryType: r.entry_type,
      bugCategory: r.bug_category,
      triggeringInput: r.triggering_input,
      observedBehavior: r.observed_behavior,
      explanation: r.explanation,
      hintUsed: r.hint_used,
      eventualFix: r.eventual_fix,
      status: r.status,
      followupProblemSlug: r.followup_problem_slug,
      followupProblemTitle: followProb?.title ?? null,
      shareInReport: r.share_in_report === 1,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  });

  res.json({ entries: enriched });
});

app.post('/api/diary', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const {
    problemSlug,
    submissionId = null,
    entryType = 'mistake',
    bugCategory = 'duplicates',
    triggeringInput = '',
    observedBehavior = '',
    explanation = '',
    hintUsed = '',
    eventualFix = '',
    shareInReport = false,
  } = req.body ?? {};

  const problem = PROBLEM_BY_SLUG.get(String(problemSlug ?? ''));
  if (!problem) {
    res.status(404).json({ error: 'Referenced problem not found.' });
    return;
  }

  const validCategories = [
    'boundary_errors',
    'duplicates',
    'loop_conditions',
    'indexing',
    'sql_joins',
    'performance',
    'language_syntax',
  ];
  const safeCat = validCategories.includes(bugCategory) ? bugCategory : 'boundary_errors';
  const safeType = entryType === 'optimization' ? 'optimization' : 'mistake';

  // Choose an intelligent follow-up problem based on the mistake category and source problem!
  let followUpSlug = problem.recommendedFollowUpSlug ?? null;
  if (problem.slug === 'second-distinct-maximum' || safeCat === 'duplicates') {
    followUpSlug =
      problem.slug === 'first-non-repeating-character'
        ? 'food-stall-tokens'
        : 'first-non-repeating-character';
  } else if (safeCat === 'loop_conditions') {
    followUpSlug =
      problem.slug === 'binary-search-never-ends'
        ? 'first-and-last-position'
        : 'binary-search-never-ends';
  } else if (safeCat === 'sql_joins') {
    followUpSlug =
      problem.slug === 'customers-without-orders'
        ? 'top-earner-per-department'
        : 'customers-without-orders';
  } else if (safeCat === 'performance') {
    followUpSlug =
      problem.slug === 'speed-up-duplicate-detection'
        ? 'range-sum-queries'
        : 'speed-up-duplicate-detection';
  }

  const now = new Date().toISOString();
  const id = 'dia_' + crypto.randomBytes(8).toString('hex');

  db.prepare(
    `INSERT INTO mistake_diary
      (id, user_id, problem_slug, submission_id, entry_type, bug_category, triggering_input,
       observed_behavior, explanation, hint_used, eventual_fix, status, followup_problem_slug,
       share_in_report, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?, ?)`
  ).run(
    id,
    user.id,
    problem.slug,
    submissionId ? String(submissionId) : null,
    safeType,
    safeCat,
    String(triggeringInput),
    String(observedBehavior),
    String(explanation),
    String(hintUsed),
    String(eventualFix),
    followUpSlug,
    shareInReport ? 1 : 0,
    now,
    now
  );

  const followProb = followUpSlug ? PROBLEM_BY_SLUG.get(followUpSlug) : null;
  res.status(201).json({
    id,
    followupProblem: followProb
      ? {
          slug: followProb.slug,
          title: followProb.title,
          topic: followProb.topic,
          difficulty: followProb.difficulty,
          reason:
            followProb.slug === 'first-non-repeating-character'
              ? `Recommended because your mistake involved handling duplicate values in ${problem.title}. First Non-Repeating Character builds fluency separating repeated from unique elements.`
              : `Chosen to revisit ${safeCat.replace(/_/g, ' ')} with a fresh problem before marking this weakness improved.`,
        }
      : null,
  });
});

app.patch('/api/diary/:id', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const { shareInReport, eventualFix, status } = req.body ?? {};
  const existing = db
    .prepare('SELECT * FROM mistake_diary WHERE id = ? AND user_id = ?')
    .get(req.params.id, user.id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Diary entry not found.' });
    return;
  }

  db.prepare(
    `UPDATE mistake_diary SET
      share_in_report = COALESCE(?, share_in_report),
      eventual_fix = COALESCE(?, eventual_fix),
      status = COALESCE(?, status),
      updated_at = ?
     WHERE id = ? AND user_id = ?`
  ).run(
    typeof shareInReport === 'boolean' ? (shareInReport ? 1 : 0) : null,
    typeof eventualFix === 'string' ? eventualFix : null,
    typeof status === 'string' && ['open', 'revisited', 'improved'].includes(status) ? status : null,
    new Date().toISOString(),
    req.params.id,
    user.id
  );

  res.json({ ok: true });
});

// ============================================================================
// CONTESTS, OLYMPIADS, AND COMPANY ROUNDS
// ============================================================================
app.get('/api/contests', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const attempts = db
    .prepare('SELECT * FROM contest_attempts WHERE user_id = ? ORDER BY started_at DESC')
    .all(user.id) as any[];

  res.json({
    events: CONTEST_EVENTS.map((e) => ({
      ...e,
      problems: e.problemSlugs.map((slug) => {
        const p = PROBLEM_BY_SLUG.get(slug)!;
        return { slug: p.slug, title: p.title, difficulty: p.difficulty, topic: p.topic };
      }),
    })),
    attempts: attempts.map((a) => ({
      id: a.id,
      contestId: a.contest_id,
      mode: a.mode,
      pasteRestricted: a.paste_restricted === 1,
      startedAt: a.started_at,
      submittedAt: a.submitted_at,
      score: a.score,
      maxScore: a.max_score,
      rank: a.rank,
      solvedSlugs: JSON.parse(a.solved_slugs_json || '[]'),
    })),
  });
});

app.post('/api/contests/:id/start', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const event = CONTEST_EVENTS.find((e) => e.id === req.params.id);
  if (!event) {
    res.status(404).json({ error: 'Contest event not found.' });
    return;
  }
  const mode = req.body?.mode === 'ranked' ? 'ranked' : 'practice';
  const pasteRestricted = mode === 'ranked' ? 1 : 0;
  const id = 'cat_' + crypto.randomBytes(8).toString('hex');
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO contest_attempts
      (id, user_id, contest_id, mode, paste_restricted, started_at, score, max_score, solved_slugs_json, is_demo)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?, '[]', 0)`
  ).run(id, user.id, event.id, mode, pasteRestricted, now, event.maxScore);

  res.status(201).json({
    attempt: {
      id,
      contestId: event.id,
      contestTitle: event.title,
      mode,
      pasteRestricted: pasteRestricted === 1,
      durationMinutes: event.durationMinutes,
      startedAt: now,
      problemSlugs: event.problemSlugs,
    },
  });
});

app.post('/api/contests/:id/finish', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const event = CONTEST_EVENTS.find((e) => e.id === req.params.id);
  if (!event) {
    res.status(404).json({ error: 'Contest event not found.' });
    return;
  }
  const active = db
    .prepare(
      `SELECT * FROM contest_attempts
       WHERE user_id = ? AND contest_id = ? AND submitted_at IS NULL
       ORDER BY started_at DESC LIMIT 1`
    )
    .get(user.id, event.id) as any;

  if (!active) {
    res.status(404).json({ error: 'No active attempt found for this event.' });
    return;
  }

  // Compute simulated rank relative to the demo leaderboard
  const higherDemoEntries = event.sampleLeaderboard.filter((l) => l.score > active.score).length;
  const computedRank = active.score > 0 ? higherDemoEntries + 1 : event.sampleLeaderboard.length + 1;
  const now = new Date().toISOString();

  db.prepare(
    'UPDATE contest_attempts SET submitted_at = ?, rank = ? WHERE id = ?'
  ).run(now, computedRank, active.id);

  res.json({
    ok: true,
    attemptId: active.id,
    score: active.score,
    maxScore: active.max_score,
    rank: computedRank,
    mode: active.mode,
    pasteRestricted: active.paste_restricted === 1,
  });
});

// ============================================================================
// STUDENT-CONTROLLED RECRUITER REPORT (CREATE, LIST, REVOKE, PUBLIC READ-ONLY)
// ============================================================================
app.get('/api/reports', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const reports = db
    .prepare('SELECT * FROM recruiter_reports WHERE user_id = ? ORDER BY created_at DESC')
    .all(user.id) as any[];

  const acceptedSubs = db
    .prepare(
      `SELECT id, problem_slug, language, passed_tests, total_tests, assistance_mode, created_at
       FROM submissions WHERE user_id = ? AND verdict = 'Accepted' AND is_demo = 0
       ORDER BY created_at DESC`
    )
    .all(user.id) as any[];

  const diaryEntries = db
    .prepare('SELECT id, problem_slug, bug_category, explanation, share_in_report, created_at FROM mistake_diary WHERE user_id = ? ORDER BY created_at DESC')
    .all(user.id) as any[];

  res.json({
    reports: reports.map((r) => ({
      id: r.id,
      token: r.token,
      title: r.title,
      includeSkills: r.include_skills === 1,
      includeContests: r.include_contests === 1,
      includeOlympiads: r.include_olympiads === 1,
      selectedSubmissionIds: JSON.parse(r.selected_submission_ids_json || '[]'),
      selectedDiaryIds: JSON.parse(r.selected_diary_ids_json || '[]'),
      revoked: r.revoked === 1,
      createdAt: r.created_at,
      revokedAt: r.revoked_at,
    })),
    availableSubmissions: acceptedSubs.map((s) => ({
      id: s.id,
      problemSlug: s.problem_slug,
      problemTitle: PROBLEM_BY_SLUG.get(s.problem_slug)?.title ?? s.problem_slug,
      language: s.language,
      passedTests: s.passed_tests,
      totalTests: s.total_tests,
      assistanceMode: s.assistance_mode,
      createdAt: s.created_at,
    })),
    availableDiaryEntries: diaryEntries.map((d) => ({
      id: d.id,
      problemSlug: d.problem_slug,
      problemTitle: PROBLEM_BY_SLUG.get(d.problem_slug)?.title ?? d.problem_slug,
      bugCategory: d.bug_category,
      explanation: d.explanation,
      shareInReport: d.share_in_report === 1,
      createdAt: d.created_at,
    })),
  });
});

app.post('/api/reports', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const {
    title = `${user.display_name} — CodeLens Engineering Report`,
    includeSkills = true,
    includeContests = true,
    includeOlympiads = true,
    selectedSubmissionIds = [],
    selectedDiaryIds = [],
  } = req.body ?? {};

  const id = 'rep_' + crypto.randomBytes(8).toString('hex');
  const token = crypto.randomBytes(18).toString('hex');
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO recruiter_reports
      (id, token, user_id, title, include_skills, include_contests, include_olympiads,
       selected_submission_ids_json, selected_diary_ids_json, revoked, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
  ).run(
    id,
    token,
    user.id,
    String(title).trim() || 'CodeLens Skill Report',
    includeSkills ? 1 : 0,
    includeContests ? 1 : 0,
    includeOlympiads ? 1 : 0,
    JSON.stringify(Array.isArray(selectedSubmissionIds) ? selectedSubmissionIds.map(String) : []),
    JSON.stringify(Array.isArray(selectedDiaryIds) ? selectedDiaryIds.map(String) : []),
    now
  );

  res.status(201).json({ id, token, createdAt: now });
});

app.post('/api/reports/:id/revoke', (req, res) => {
  const user = resolveUserFromAuthHeader(req.headers.authorization);
  const result = db
    .prepare(
      'UPDATE recruiter_reports SET revoked = 1, revoked_at = ? WHERE id = ? AND user_id = ?'
    )
    .run(new Date().toISOString(), req.params.id, user.id);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Report link not found.' });
    return;
  }
  res.json({ ok: true, revoked: true });
});

// Public Read-Only Recruiter Report — never exposes private dashboard or unshared diary entries!
app.get('/api/public/report/:token', (req, res) => {
  const report = db
    .prepare('SELECT * FROM recruiter_reports WHERE token = ?')
    .get(req.params.token) as any;

  if (!report) {
    res.status(404).json({ error: 'This CodeLens report link does not exist.' });
    return;
  }
  if (report.revoked === 1) {
    res.status(410).json({ error: 'This CodeLens report link was revoked by the student.' });
    return;
  }

  const owner = db.prepare('SELECT * FROM users WHERE id = ?').get(report.user_id) as UserRow;
  const dash = buildDashboardData(owner);

  const selectedSubIds: string[] = JSON.parse(report.selected_submission_ids_json || '[]');
  const selectedDiaryIds: string[] = JSON.parse(report.selected_diary_ids_json || '[]');

  const codeSamples = selectedSubIds
    .map((subId) =>
      db
        .prepare(
          `SELECT id, problem_slug, language, code, verdict, passed_tests, total_tests,
                  assistance_mode, runtime_ms, created_at
           FROM submissions WHERE id = ? AND user_id = ? AND is_demo = 0`
        )
        .get(subId, owner.id) as any
    )
    .filter(Boolean)
    .map((s) => {
      const p = PROBLEM_BY_SLUG.get(s.problem_slug);
      return {
        id: s.id,
        problemTitle: p?.title ?? s.problem_slug,
        topic: p?.topic ?? '',
        difficulty: p?.difficulty ?? '',
        language: s.language,
        code: s.code,
        verdict: s.verdict,
        passedTests: s.passed_tests,
        totalTests: s.total_tests,
        assistanceMode: s.assistance_mode,
        runtimeMs: s.runtime_ms,
        createdAt: s.created_at,
      };
    });

  // Private mistake diary remains strictly hidden EXCEPT individual entries explicitly chosen by the student
  const sharedDiary = selectedDiaryIds
    .map((diaId) =>
      db
        .prepare('SELECT * FROM mistake_diary WHERE id = ? AND user_id = ?')
        .get(diaId, owner.id) as any
    )
    .filter(Boolean)
    .map((d) => ({
      id: d.id,
      problemTitle: PROBLEM_BY_SLUG.get(d.problem_slug)?.title ?? d.problem_slug,
      bugCategory: d.bug_category,
      explanation: d.explanation,
      eventualFix: d.eventual_fix,
      status: d.status,
      createdAt: d.created_at,
    }));

  const contestHistory = report.include_contests
    ? (db
        .prepare(
          `SELECT contest_id, mode, paste_restricted, score, max_score, rank, submitted_at
           FROM contest_attempts WHERE user_id = ? AND submitted_at IS NOT NULL AND is_demo = 0
           ORDER BY submitted_at DESC`
        )
        .all(owner.id) as any[]
      ).map((c) => {
        const ev = CONTEST_EVENTS.find((e) => e.id === c.contest_id);
        return {
          contestTitle: ev?.title ?? c.contest_id,
          category: ev?.category ?? 'weekly',
          isDemoEvent: ev?.isDemoEvent ?? true,
          mode: c.mode,
          pasteRestricted: c.paste_restricted === 1,
          score: c.score,
          maxScore: c.max_score,
          rank: c.rank,
          submittedAt: c.submitted_at,
        };
      })
    : [];

  res.json({
    report: {
      title: report.title,
      studentDisplayName: owner.display_name,
      studentHandle: owner.handle,
      createdAt: report.created_at,
      summary: {
        uniqueSolved: dash.counts.uniqueSolved,
        independentSolves: dash.counts.independentSolves,
        hintAssistedSolves: dash.counts.hintAssistedSolves,
        solutionsRevealed: dash.counts.solutionsRevealed,
        difficulty: dash.difficulty,
        practicePoints: dash.distinctMetrics.practicePoints,
        contestRating: report.include_contests ? dash.distinctMetrics.contestRating : null,
        contestRank: report.include_contests ? dash.distinctMetrics.contestRank : null,
        assessmentScore: report.include_contests ? dash.distinctMetrics.assessmentScore : null,
        olympiadQualifications: report.include_olympiads ? dash.contestsSummary.olympiadQualifications : null,
      },
      skills: report.include_skills ? dash.skills.categoryBreakdown : [],
      evidenceProblems: dash.buckets.solved,
      contestHistory,
      codeSamples,
      sharedDiary,
      privacyNote:
        'Read-only CodeLens verification report. Private mistake diary entries, unshared drafts, and private dashboard controls are not accessible through this link.',
    },
  });
});

// ============================================================================
// VITE DEV MIDDLEWARE / PRODUCTION STATIC HOSTING
// ============================================================================
const PORT = 3000;

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CodeLens server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
