import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import path from 'node:path';

const DB_PATH = path.resolve(process.cwd(), 'codelens.db');

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    handle TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    email TEXT UNIQUE,
    password_hash TEXT,
    is_guest INTEGER NOT NULL DEFAULT 0,
    goal TEXT NOT NULL DEFAULT 'Interview Preparation',
    preferred_language TEXT NOT NULL DEFAULT 'javascript',
    level TEXT NOT NULL DEFAULT 'Intermediate',
    daily_minutes INTEGER NOT NULL DEFAULT 30,
    onboarding_completed INTEGER NOT NULL DEFAULT 0,
    weekly_goal INTEGER NOT NULL DEFAULT 5,
    reminders_enabled INTEGER NOT NULL DEFAULT 0,
    reminder_time TEXT NOT NULL DEFAULT '19:00',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS drafts (
    user_id TEXT NOT NULL,
    problem_slug TEXT NOT NULL,
    language TEXT NOT NULL,
    code TEXT NOT NULL DEFAULT '',
    web_html TEXT NOT NULL DEFAULT '',
    web_css TEXT NOT NULL DEFAULT '',
    web_js TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, problem_slug, language),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS problem_progress (
    user_id TEXT NOT NULL,
    problem_slug TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'not_started',
    best_assistance TEXT,
    attempts_count INTEGER NOT NULL DEFAULT 0,
    hints_used_count INTEGER NOT NULL DEFAULT 0,
    solution_revealed INTEGER NOT NULL DEFAULT 0,
    needs_revision INTEGER NOT NULL DEFAULT 0,
    first_solved_at TEXT,
    last_attempted_at TEXT,
    PRIMARY KEY (user_id, problem_slug),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    problem_slug TEXT NOT NULL,
    language TEXT NOT NULL,
    code TEXT NOT NULL,
    verdict TEXT NOT NULL,
    passed_tests INTEGER NOT NULL,
    total_tests INTEGER NOT NULL,
    runtime_ms INTEGER NOT NULL DEFAULT 0,
    hints_used INTEGER NOT NULL DEFAULT 0,
    solution_revealed INTEGER NOT NULL DEFAULT 0,
    assistance_mode TEXT NOT NULL DEFAULT 'independent',
    contest_id TEXT,
    contest_mode TEXT,
    paste_restricted INTEGER NOT NULL DEFAULT 0,
    failing_case_json TEXT,
    ai_review_json TEXT,
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS mistake_diary (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    problem_slug TEXT NOT NULL,
    submission_id TEXT,
    entry_type TEXT NOT NULL DEFAULT 'mistake',
    bug_category TEXT NOT NULL,
    triggering_input TEXT NOT NULL DEFAULT '',
    observed_behavior TEXT NOT NULL DEFAULT '',
    explanation TEXT NOT NULL DEFAULT '',
    hint_used TEXT NOT NULL DEFAULT '',
    eventual_fix TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open',
    followup_problem_slug TEXT,
    share_in_report INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS contest_attempts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    contest_id TEXT NOT NULL,
    mode TEXT NOT NULL DEFAULT 'practice',
    paste_restricted INTEGER NOT NULL DEFAULT 0,
    started_at TEXT NOT NULL,
    submitted_at TEXT,
    score INTEGER NOT NULL DEFAULT 0,
    max_score INTEGER NOT NULL DEFAULT 300,
    rank INTEGER,
    solved_slugs_json TEXT NOT NULL DEFAULT '[]',
    is_demo INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS recruiter_reports (
    id TEXT PRIMARY KEY,
    token TEXT UNIQUE NOT NULL,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    include_skills INTEGER NOT NULL DEFAULT 1,
    include_contests INTEGER NOT NULL DEFAULT 1,
    include_olympiads INTEGER NOT NULL DEFAULT 1,
    selected_submission_ids_json TEXT NOT NULL DEFAULT '[]',
    selected_diary_ids_json TEXT NOT NULL DEFAULT '[]',
    revoked INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    revoked_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

export const GUEST_USER_ID = 'guest-workspace';

// Ensure persistent Guest Workspace exists immediately
const existingGuest = db.prepare('SELECT id FROM users WHERE id = ?').get(GUEST_USER_ID);
if (!existingGuest) {
  db.prepare(
    `INSERT INTO users (id, handle, display_name, email, is_guest, goal, preferred_language, level, daily_minutes, onboarding_completed, weekly_goal, created_at)
     VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, 0, 5, ?)`
  ).run(
    GUEST_USER_ID,
    'guest',
    'Guest Student',
    null,
    'Coding Interview Prep',
    'javascript',
    'Intermediate',
    30,
    new Date().toISOString()
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createSession(userId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7);
  db.prepare(
    'INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)'
  ).run(token, userId, now.toISOString(), expires.toISOString());
  return token;
}

export interface UserRow {
  id: string;
  handle: string;
  display_name: string;
  email: string | null;
  is_guest: number;
  goal: string;
  preferred_language: string;
  level: string;
  daily_minutes: number;
  onboarding_completed: number;
  weekly_goal: number;
  reminders_enabled: number;
  reminder_time: string;
  created_at: string;
}

export function resolveUserFromAuthHeader(authHeader?: string): UserRow {
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      const row = db
        .prepare(
          `SELECT u.* FROM sessions s
           JOIN users u ON u.id = s.user_id
           WHERE s.token = ? AND s.expires_at > ?`
        )
        .get(token, new Date().toISOString()) as UserRow | undefined;
      if (row) return row;
    }
  }
  return db.prepare('SELECT * FROM users WHERE id = ?').get(GUEST_USER_ID) as UserRow;
}

// Explicit Sample Demo Cohort Records — clearly labeled as Demo Data, never mixed with real attempts
export const SAMPLE_DEMO_ACTIVITY = {
  label: 'Demo Sample Student Cohort (Simulated Reference Data)',
  note: 'Sample reference records for comparison only. Real attempts in your workspace are stored and calculated completely separately.',
  sampleStudents: [
    {
      name: 'Aarav M. (Demo Profile)',
      uniqueSolved: 28,
      independentSolves: 21,
      hintAssisted: 5,
      solutionsRevealed: 2,
      contestRating: 1642,
      olympiadNote: 'Simulated State Regional Qualifier (Demo)',
    },
    {
      name: 'Diya K. (Demo Profile)',
      uniqueSolved: 19,
      independentSolves: 14,
      hintAssisted: 4,
      solutionsRevealed: 1,
      contestRating: 1518,
      olympiadNote: 'Simulated Weekly Top 10% (Demo)',
    },
  ],
};
