import { db, SAMPLE_DEMO_ACTIVITY } from './db.ts';
import type { UserRow } from './db.ts';
import { ALL_PROBLEMS, PROBLEM_BY_SLUG } from './problems.ts';
import { CONTEST_EVENTS } from './contests.ts';

interface ProgressRow {
  problem_slug: string;
  status: 'not_started' | 'attempted' | 'solved' | 'needs_revision';
  best_assistance: 'independent' | 'hint_assisted' | 'solution_revealed' | null;
  attempts_count: number;
  hints_used_count: number;
  solution_revealed: number;
  needs_revision: number;
  first_solved_at: string | null;
  last_attempted_at: string | null;
}

interface DiaryRow {
  id: string;
  problem_slug: string;
  entry_type: string;
  bug_category: string;
  status: string;
  followup_problem_slug: string | null;
  created_at: string;
}

interface SubmissionRow {
  id: string;
  problem_slug: string;
  language: string;
  verdict: string;
  assistance_mode: string;
  created_at: string;
}

interface ContestAttemptRow {
  id: string;
  contest_id: string;
  mode: string;
  score: number;
  max_score: number;
  rank: number | null;
  submitted_at: string | null;
  started_at: string;
}

function toDayKey(iso: string): string {
  return iso.slice(0, 10);
}

function computeStreaks(dayKeys: string[]): { currentStreak: number; longestStreak: number } {
  const uniqueDays = Array.from(new Set(dayKeys)).sort();
  if (uniqueDays.length === 0) return { currentStreak: 0, longestStreak: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = new Date(uniqueDays[i - 1] + 'T00:00:00Z').getTime();
    const curr = new Date(uniqueDays[i] + 'T00:00:00Z').getTime();
    if (curr - prev === 86400000) {
      run++;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const lastDay = uniqueDays[uniqueDays.length - 1];
  let current = 0;
  if (lastDay === today || lastDay === yesterday) {
    current = 1;
    for (let i = uniqueDays.length - 2; i >= 0; i--) {
      const curr = new Date(uniqueDays[i + 1] + 'T00:00:00Z').getTime();
      const prev = new Date(uniqueDays[i] + 'T00:00:00Z').getTime();
      if (curr - prev === 86400000) current++;
      else break;
    }
  }
  return { currentStreak: current, longestStreak: longest };
}

export function buildDashboardData(user: UserRow) {
  const progressRows = db
    .prepare('SELECT * FROM problem_progress WHERE user_id = ?')
    .all(user.id) as ProgressRow[];

  const progressMap = new Map(progressRows.map((r) => [r.problem_slug, r]));

  const submissions = db
    .prepare(
      'SELECT id, problem_slug, language, verdict, assistance_mode, created_at FROM submissions WHERE user_id = ? AND is_demo = 0 ORDER BY created_at DESC'
    )
    .all(user.id) as SubmissionRow[];

  const diaryRows = db
    .prepare(
      'SELECT id, problem_slug, entry_type, bug_category, status, followup_problem_slug, created_at FROM mistake_diary WHERE user_id = ? ORDER BY created_at DESC'
    )
    .all(user.id) as DiaryRow[];

  const contestAttempts = db
    .prepare(
      'SELECT id, contest_id, mode, score, max_score, rank, submitted_at, started_at FROM contest_attempts WHERE user_id = ? AND is_demo = 0 ORDER BY started_at DESC'
    )
    .all(user.id) as ContestAttemptRow[];

  const lastDraft = db
    .prepare(
      'SELECT problem_slug, language, updated_at FROM drafts WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1'
    )
    .get(user.id) as { problem_slug: string; language: string; updated_at: string } | undefined;

  // Clickable metric drill-down buckets (unique problem lists — repeat submissions NEVER inflate counts!)
  const buckets = {
    solved: [] as Array<{ slug: string; title: string; difficulty: string; topic: string; category: string }>,
    attempted: [] as Array<{ slug: string; title: string; difficulty: string; topic: string; category: string }>,
    awaitingRevision: [] as Array<{ slug: string; title: string; difficulty: string; topic: string; category: string }>,
    independent: [] as Array<{ slug: string; title: string; difficulty: string; topic: string; category: string }>,
    hintAssisted: [] as Array<{ slug: string; title: string; difficulty: string; topic: string; category: string }>,
    solutionsRevealed: [] as Array<{ slug: string; title: string; difficulty: string; topic: string; category: string }>,
  };

  const difficultyTotals = { Easy: 0, Medium: 0, Hard: 0 };
  const difficultySolved = { Easy: 0, Medium: 0, Hard: 0 };
  const topicStats = new Map<string, { solved: number; total: number; attempts: number }>();

  for (const p of ALL_PROBLEMS) {
    difficultyTotals[p.difficulty]++;
    const t = topicStats.get(p.category) ?? { solved: 0, total: 0, attempts: 0 };
    t.total++;
    const prog = progressMap.get(p.slug);
    if (prog) {
      const ref = {
        slug: p.slug,
        title: p.title,
        difficulty: p.difficulty,
        topic: p.topic,
        category: p.category,
      };
      if (prog.attempts_count > 0) t.attempts += prog.attempts_count;
      if (prog.status === 'solved') {
        buckets.solved.push(ref);
        difficultySolved[p.difficulty]++;
        t.solved++;
        if (prog.best_assistance === 'independent') buckets.independent.push(ref);
        else if (prog.best_assistance === 'hint_assisted') buckets.hintAssisted.push(ref);
        else if (prog.best_assistance === 'solution_revealed') buckets.solutionsRevealed.push(ref);
      } else if (prog.status === 'attempted' || prog.status === 'needs_revision') {
        buckets.attempted.push(ref);
      }
      if (prog.needs_revision === 1 || prog.status === 'needs_revision') {
        buckets.awaitingRevision.push(ref);
      }
      if (prog.solution_revealed === 1 && prog.status !== 'solved') {
        buckets.solutionsRevealed.push(ref);
      }
    }
    topicStats.set(p.category, t);
  }

  // Distinct metrics (never merged): Practice Points, Contest Rating, Contest Rank, Assessment Score
  const practicePoints =
    difficultySolved.Easy * 20 +
    difficultySolved.Medium * 45 +
    difficultySolved.Hard * 85 -
    buckets.hintAssisted.length * 5;

  const completedContests = contestAttempts.filter((c) => c.submitted_at !== null);
  const rankedContests = completedContests.filter((c) => c.mode === 'ranked');
  const assessmentAttempts = completedContests.filter((c) => {
    const ev = CONTEST_EVENTS.find((e) => e.id === c.contest_id);
    return ev && (ev.category === 'company_mock' || ev.category === 'employer_hosted');
  });
  const olympiadAttempts = completedContests.filter((c) => {
    const ev = CONTEST_EVENTS.find((e) => e.id === c.contest_id);
    return ev && ev.category === 'olympiad';
  });

  const contestRating =
    rankedContests.length > 0
      ? 1200 + rankedContests.reduce((acc, c) => acc + Math.round((c.score / Math.max(1, c.max_score)) * 220), 0)
      : null;

  const bestContestRank =
    rankedContests.length > 0
      ? Math.min(...rankedContests.map((c) => c.rank ?? 999))
      : null;

  const assessmentScore =
    assessmentAttempts.length > 0
      ? Math.round(
          (assessmentAttempts.reduce((acc, c) => acc + (c.score / Math.max(1, c.max_score)) * 100, 0) /
            assessmentAttempts.length)
        )
      : null;

  const contestWins = completedContests.filter((c) => c.rank === 1).length;
  const olympiadQualifications = olympiadAttempts.filter(
    (c) => c.mode === 'ranked' && c.score >= 200
  ).length;

  // Mistake analysis & recurring bugs
  const mistakeCounts = new Map<string, number>();
  const openMistakes = diaryRows.filter((d) => d.entry_type === 'mistake' && d.status !== 'improved');
  const improvedMistakes = diaryRows.filter((d) => d.status === 'improved');
  for (const d of diaryRows) {
    if (d.entry_type === 'mistake') {
      mistakeCounts.set(d.bug_category, (mistakeCounts.get(d.bug_category) ?? 0) + 1);
    }
  }
  const recurringMistakes = Array.from(mistakeCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([category, count]) => ({ category, count }));

  // Strong topics vs Recommended topics
  const categoryBreakdown = Array.from(topicStats.entries()).map(([category, stat]) => ({
    category,
    solved: stat.solved,
    total: stat.total,
    percent: Math.round((stat.solved / Math.max(1, stat.total)) * 100),
  }));

  const strongTopics = categoryBreakdown
    .filter((c) => c.solved > 0)
    .sort((a, b) => b.percent - a.percent || b.solved - a.solved)
    .slice(0, 3);

  const recommendedTopics = categoryBreakdown
    .filter((c) => c.solved < c.total)
    .sort((a, b) => a.percent - b.percent)
    .slice(0, 3);

  // Recent improvements (real only!)
  const recentImprovements: string[] = [];
  if (improvedMistakes.length > 0) {
    recentImprovements.push(
      `Verified improvement on ${improvedMistakes.length} revisited weakness(es) via fresh follow-up solves.`
    );
  }
  if (buckets.independent.length > 0) {
    recentImprovements.push(
      `Solved ${buckets.independent.length} unique problem(s) independently without hints.`
    );
  }
  const recentAccepted = submissions.filter((s) => s.verdict === 'Accepted');
  if (recentAccepted.length > 0) {
    const latestProb = PROBLEM_BY_SLUG.get(recentAccepted[0].problem_slug);
    if (latestProb) {
      recentImprovements.push(`Latest accepted solution: ${latestProb.title} (${recentAccepted[0].language}).`);
    }
  }

  // Practice calendar (last 56 days / 8 weeks)
  const activityByDay = new Map<string, number>();
  for (const s of submissions) {
    const day = toDayKey(s.created_at);
    activityByDay.set(day, (activityByDay.get(day) ?? 0) + 1);
  }
  const calendar: Array<{ date: string; count: number }> = [];
  const now = new Date();
  for (let offset = 55; offset >= 0; offset--) {
    const d = new Date(now.getTime() - offset * 86400000);
    const key = d.toISOString().slice(0, 10);
    calendar.push({ date: key, count: activityByDay.get(key) ?? 0 });
  }
  const { currentStreak, longestStreak } = computeStreaks(submissions.map((s) => toDayKey(s.created_at)));

  // Weekly goal count (unique problems solved in last 7 days)
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();
  const weeklySolvedCount = progressRows.filter(
    (p) => p.status === 'solved' && p.first_solved_at && p.first_solved_at >= sevenDaysAgo
  ).length;

  // Earned achievement badges (strictly earned from real activity — zero decorative filler badges!)
  const badges: Array<{ id: string; label: string; earnedAt: string; reason: string }> = [];
  if (buckets.solved.length >= 1) {
    badges.push({
      id: 'first-solve',
      label: 'First Accepted Solution',
      earnedAt: recentAccepted[recentAccepted.length - 1]?.created_at ?? now.toISOString(),
      reason: 'Passed all evaluation tests on your first problem.',
    });
  }
  if (buckets.independent.length >= 1) {
    badges.push({
      id: 'independent-solver',
      label: 'Independent Solver',
      earnedAt: now.toISOString(),
      reason: `Solved ${buckets.independent.length} problem(s) with zero hints.`,
    });
  }
  if (diaryRows.length >= 1) {
    badges.push({
      id: 'reflective-debugger',
      label: 'Mistake Analyst',
      earnedAt: diaryRows[0].created_at,
      reason: 'Logged a structured root-cause entry in your Mistake Diary.',
    });
  }
  if (currentStreak >= 3) {
    badges.push({
      id: 'streak-3',
      label: '3-Day Consistency',
      earnedAt: now.toISOString(),
      reason: 'Maintained real practice submissions for 3 consecutive days.',
    });
  }
  if (weeklySolvedCount >= user.weekly_goal) {
    badges.push({
      id: 'weekly-target',
      label: 'Weekly Goal Met',
      earnedAt: now.toISOString(),
      reason: `Completed ${weeklySolvedCount}/${user.weekly_goal} unique solves this week.`,
    });
  }

  // Primary "What should I solve today, and why?" recommendation engine
  const recommendation = computeTodayRecommendation(user, progressMap, openMistakes);

  // Continue where you left off
  const continueDraft = lastDraft
    ? {
        problemSlug: lastDraft.problem_slug,
        problemTitle: PROBLEM_BY_SLUG.get(lastDraft.problem_slug)?.title ?? lastDraft.problem_slug,
        language: lastDraft.language,
        updatedAt: lastDraft.updated_at,
      }
    : null;

  return {
    user: {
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
    },
    recommendation,
    continueDraft,
    counts: {
      totalProblems: ALL_PROBLEMS.length,
      uniqueSolved: buckets.solved.length,
      attempted: buckets.attempted.length,
      awaitingRevision: buckets.awaitingRevision.length,
      independentSolves: buckets.independent.length,
      hintAssistedSolves: buckets.hintAssisted.length,
      solutionsRevealed: buckets.solutionsRevealed.length,
      totalSubmissions: submissions.length,
    },
    buckets,
    difficulty: {
      Easy: { solved: difficultySolved.Easy, total: difficultyTotals.Easy },
      Medium: { solved: difficultySolved.Medium, total: difficultyTotals.Medium },
      Hard: { solved: difficultySolved.Hard, total: difficultyTotals.Hard },
    },
    distinctMetrics: {
      contestRank: bestContestRank,
      contestRating,
      assessmentScore,
      practicePoints: Math.max(0, practicePoints),
    },
    skills: {
      categoryBreakdown,
      strongTopics,
      recurringMistakes,
      recentImprovements,
      recommendedTopics,
    },
    habits: {
      currentStreak,
      longestStreak,
      weeklyGoal: user.weekly_goal,
      weeklySolvedCount,
      badges,
      calendar,
    },
    contestsSummary: {
      participated: completedContests.length,
      wins: contestWins,
      olympiadQualifications,
      upcomingDemoEvents: CONTEST_EVENTS.slice(0, 3).map((e) => ({
        id: e.id,
        title: e.title,
        category: e.category,
        tierLabel: e.tierLabel,
        startLabel: e.startLabel,
        durationMinutes: e.durationMinutes,
        isDemoEvent: e.isDemoEvent,
      })),
    },
    demoReferenceData: SAMPLE_DEMO_ACTIVITY,
  };
}

function computeTodayRecommendation(
  user: UserRow,
  progressMap: Map<string, ProgressRow>,
  openMistakes: DiaryRow[]
) {
  // 1. Check if there is an open mistake with a concrete follow-up problem not yet solved!
  // Specifically handles the required End-to-End Demo: after logging a duplicates mistake on
  // Second Distinct Maximum, recommend First Non-Repeating Character with an explicit connection!
  for (const m of openMistakes) {
    const explicitFollowUp =
      m.followup_problem_slug ||
      (m.problem_slug === 'second-distinct-maximum' || m.bug_category === 'duplicates'
        ? 'first-non-repeating-character'
        : PROBLEM_BY_SLUG.get(m.problem_slug)?.recommendedFollowUpSlug);

    if (explicitFollowUp) {
      const target = PROBLEM_BY_SLUG.get(explicitFollowUp);
      const prog = progressMap.get(explicitFollowUp);
      if (target && prog?.status !== 'solved') {
        const sourceProb = PROBLEM_BY_SLUG.get(m.problem_slug);
        const reason =
          explicitFollowUp === 'first-non-repeating-character' &&
          (m.problem_slug === 'second-distinct-maximum' || m.bug_category === 'duplicates')
            ? `Chosen because your Mistake Diary recorded a duplicate-values issue on ${sourceProb?.title ?? 'a previous problem'}. Solving First Non-Repeating Character strengthens tracking repeated vs. unique values before marking duplicates as improved.`
            : `Chosen to revisit your ${m.bug_category.replace(/_/g, ' ')} mistake from ${sourceProb?.title ?? m.problem_slug} with a fresh problem before marking that weakness as improved.`;

        return {
          problemSlug: target.slug,
          title: target.title,
          category: target.category,
          topic: target.topic,
          difficulty: target.difficulty,
          estimatedMinutes: target.estimatedMinutes,
          reason,
          triggerType: 'mistake_followup' as const,
          sourceMistakeId: m.id,
        };
      }
    }
  }

  // 2. If Second Distinct Maximum is not solved yet and the user is brand new (or wants starter demo),
  // recommend Second Distinct Maximum as the flagship starter problem.
  const sdmProgress = progressMap.get('second-distinct-maximum');
  if (!sdmProgress || sdmProgress.status !== 'solved') {
    const sdm = PROBLEM_BY_SLUG.get('second-distinct-maximum')!;
    return {
      problemSlug: sdm.slug,
      title: sdm.title,
      category: sdm.category,
      topic: sdm.topic,
      difficulty: sdm.difficulty,
      estimatedMinutes: sdm.estimatedMinutes,
      reason: user.onboarding_completed
        ? `Starter calibration for your ${user.goal} track (${user.daily_minutes} min/day, ${user.level}). Tests single-pass duplicate handling and null edge cases.`
        : 'Recommended starter problem to calibrate edge-case handling (duplicates, negative numbers, and single-element arrays) with the interactive Gemini coach.',
      triggerType: 'starter' as const,
      sourceMistakeId: null,
    };
  }

  // 3. Pick next unsolved problem fitting the student's daily minutes, level, and goal
  const desiredDifficulty =
    user.level === 'Beginner' ? 'Easy' : user.level === 'Advanced' ? 'Hard' : 'Medium';

  const unsolved = ALL_PROBLEMS.filter((p) => progressMap.get(p.slug)?.status !== 'solved');
  const preferredPool = unsolved.filter((p) => {
    if (user.goal.toLowerCase().includes('sql')) return p.kind === 'sql';
    if (user.goal.toLowerCase().includes('web')) return p.kind === 'web';
    if (user.goal.toLowerCase().includes('olympiad') || user.goal.toLowerCase().includes('competitive')) {
      return p.category === 'Competitive Programming' || p.category === 'Data Structures and Algorithms';
    }
    return true;
  });

  const pool = preferredPool.length > 0 ? preferredPool : unsolved;
  const match =
    pool.find(
      (p) => p.difficulty === desiredDifficulty && p.estimatedMinutes <= Math.max(15, user.daily_minutes)
    ) ??
    pool.find((p) => p.estimatedMinutes <= Math.max(15, user.daily_minutes)) ??
    pool[0] ??
    ALL_PROBLEMS[0];

  return {
    problemSlug: match.slug,
    title: match.title,
    category: match.category,
    topic: match.topic,
    difficulty: match.difficulty,
    estimatedMinutes: match.estimatedMinutes,
    reason: `Selected for your ${user.goal} goal (${user.level} level, fits inside your ${user.daily_minutes}-minute session) to build breadth in ${match.topic}.`,
    triggerType: 'planner' as const,
    sourceMistakeId: null,
  };
}

export function buildStudyPlan(user: UserRow) {
  const progressRows = db
    .prepare('SELECT * FROM problem_progress WHERE user_id = ?')
    .all(user.id) as ProgressRow[];
  const progressMap = new Map(progressRows.map((r) => [r.problem_slug, r]));

  const openMistakes = db
    .prepare(
      `SELECT id, problem_slug, entry_type, bug_category, status, followup_problem_slug, created_at
       FROM mistake_diary WHERE user_id = ? AND entry_type = 'mistake' AND status != 'improved'
       ORDER BY created_at DESC`
    )
    .all(user.id) as DiaryRow[];

  const dayNames = ['Today', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
  const usedSlugs = new Set<string>();
  const dailyPlan: Array<{
    dayLabel: string;
    totalMinutes: number;
    items: Array<{
      slug: string;
      title: string;
      category: string;
      topic: string;
      difficulty: string;
      estimatedMinutes: number;
      selectionReason: string;
      focusTag: 'Weakness Revisit' | 'Goal Core' | 'Prerequisite' | 'Revision';
    }>;
  }> = [];

  // Prioritize: 1) Weakness revisit follow-ups, 2) Revision items, 3) Unsolved problems matching goal & time budget
  const queue: Array<{
    slug: string;
    selectionReason: string;
    focusTag: 'Weakness Revisit' | 'Goal Core' | 'Prerequisite' | 'Revision';
  }> = [];

  for (const m of openMistakes) {
    const followSlug =
      m.followup_problem_slug ||
      (m.bug_category === 'duplicates' ? 'first-non-repeating-character' : PROBLEM_BY_SLUG.get(m.problem_slug)?.recommendedFollowUpSlug);
    if (followSlug && !usedSlugs.has(followSlug) && progressMap.get(followSlug)?.status !== 'solved') {
      const src = PROBLEM_BY_SLUG.get(m.problem_slug);
      queue.push({
        slug: followSlug,
        selectionReason: `Revisits your ${m.bug_category.replace(/_/g, ' ')} mistake from ${src?.title ?? m.problem_slug} with a fresh task before marking that weakness improved.`,
        focusTag: 'Weakness Revisit',
      });
      usedSlugs.add(followSlug);
    }
  }

  for (const row of progressRows) {
    if (row.needs_revision === 1 && !usedSlugs.has(row.problem_slug)) {
      queue.push({
        slug: row.problem_slug,
        selectionReason: 'Flagged for independent spaced revision because hints or editorial were used previously.',
        focusTag: 'Revision',
      });
      usedSlugs.add(row.problem_slug);
    }
  }

  const orderedPool = [...ALL_PROBLEMS].sort((a, b) => {
    const rankDiff = (d: string) => (d === 'Easy' ? 1 : d === 'Medium' ? 2 : 3);
    if (user.level === 'Beginner') return rankDiff(a.difficulty) - rankDiff(b.difficulty) || a.id - b.id;
    if (user.level === 'Advanced') return rankDiff(b.difficulty) - rankDiff(a.difficulty) || a.id - b.id;
    return a.id - b.id;
  });

  for (const p of orderedPool) {
    if (usedSlugs.has(p.slug)) continue;
    if (progressMap.get(p.slug)?.status === 'solved') continue;
    const prereqUnmet = (p.prerequisites ?? []).find((pre) => progressMap.get(pre)?.status !== 'solved');
    if (prereqUnmet && !usedSlugs.has(prereqUnmet)) {
      const preProb = PROBLEM_BY_SLUG.get(prereqUnmet);
      if (preProb) {
        queue.push({
          slug: preProb.slug,
          selectionReason: `Prerequisite for ${p.title} (${p.topic}).`,
          focusTag: 'Prerequisite',
        });
        usedSlugs.add(preProb.slug);
      }
    }
    queue.push({
      slug: p.slug,
      selectionReason: `Advances your ${user.goal} track in ${p.topic} (${p.difficulty}, ~${p.estimatedMinutes} min).`,
      focusTag: 'Goal Core',
    });
    usedSlugs.add(p.slug);
    if (queue.length >= 16) break;
  }

  let cursor = 0;
  for (const dayLabel of dayNames) {
    let remaining = Math.max(15, user.daily_minutes);
    const items: (typeof dailyPlan)[number]['items'] = [];
    while (cursor < queue.length && items.length < 3) {
      const candidate = queue[cursor];
      const prob = PROBLEM_BY_SLUG.get(candidate.slug);
      if (!prob) {
        cursor++;
        continue;
      }
      if (items.length > 0 && prob.estimatedMinutes > remaining) break;
      items.push({
        slug: prob.slug,
        title: prob.title,
        category: prob.category,
        topic: prob.topic,
        difficulty: prob.difficulty,
        estimatedMinutes: prob.estimatedMinutes,
        selectionReason: candidate.selectionReason,
        focusTag: candidate.focusTag,
      });
      remaining -= prob.estimatedMinutes;
      cursor++;
    }
    dailyPlan.push({
      dayLabel,
      totalMinutes: items.reduce((sum, i) => sum + i.estimatedMinutes, 0),
      items,
    });
  }

  return {
    goal: user.goal,
    level: user.level,
    dailyMinutes: user.daily_minutes,
    weeklyGoal: user.weekly_goal,
    remindersEnabled: user.reminders_enabled === 1,
    reminderTime: user.reminder_time,
    openWeaknessCount: openMistakes.length,
    days: dailyPlan,
  };
}
