import React from 'react';
import { Search } from 'lucide-react';
import { LANGUAGE_LABELS } from '../types';
import type { LanguageId, ProblemSummary } from '../types';

interface LibraryViewProps {
  problems: ProblemSummary[];
  loading: boolean;
  onOpenProblem: (slug: string, options?: { loadDemoBuggy?: boolean }) => void;
}

const CATEGORIES = [
  'All categories',
  'Programming Fundamentals',
  'Data Structures and Algorithms',
  'Competitive Programming',
  'Story-Based Problem Solving',
  'SQL and Databases',
  'Web Development',
  'Debugging and Optimization',
  'Company-Style Coding Assessments',
];

export function LibraryView({ problems, loading, onOpenProblem }: LibraryViewProps) {
  const [search, setSearch] = React.useState('');
  const [category, setCategory] = React.useState('All categories');
  const [topic, setTopic] = React.useState('All topics');
  const [difficulty, setDifficulty] = React.useState('All');
  const [language, setLanguage] = React.useState('All');
  const [maxTime, setMaxTime] = React.useState('All');
  const [status, setStatus] = React.useState('All');

  const topics = React.useMemo(() => {
    const set = new Set<string>();
    for (const p of problems) set.add(p.topic);
    return ['All topics', ...Array.from(set).sort()];
  }, [problems]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (q) {
        const hay = `${p.id} ${p.title} ${p.category} ${p.topic} ${p.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (category !== 'All categories' && p.category !== category) return false;
      if (topic !== 'All topics' && p.topic !== topic) return false;
      if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
      if (language !== 'All' && !p.supportedLanguages.includes(language as LanguageId)) return false;
      if (maxTime !== 'All' && p.estimatedMinutes > Number(maxTime)) return false;
      if (status !== 'All' && p.status !== status) return false;
      return true;
    });
  }, [problems, search, category, topic, difficulty, language, maxTime, status]);

  function resetFilters() {
    setSearch('');
    setCategory('All categories');
    setTopic('All topics');
    setDifficulty('All');
    setLanguage('All');
    setMaxTime('All');
    setStatus('All');
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Practice Library</h1>
          <p className="text-sm text-slate-600 mt-1">
            {problems.length} original starter problems across algorithms, competitive programming, SQL, web development, debugging, and assessments.
          </p>
        </div>
        <div className="text-xs text-slate-500 font-mono tabular-nums">
          Showing {filtered.length} of {problems.length} tasks
        </div>
      </div>

      {/* Compact Filter Bar */}
      <section aria-label="Problem filters" className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search all 42 problems by title, topic, or number..."
              aria-label="Search problems"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-600"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="md:col-span-3 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-600"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            aria-label="Filter by topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="md:col-span-2 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-600"
          >
            {topics.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="md:col-span-1 px-2.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-600"
          >
            <option value="All">All levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            aria-label="Filter by language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="md:col-span-2 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-600"
          >
            <option value="All">All languages</option>
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
            <option value="sql">SQL</option>
            <option value="html_css_js">HTML / CSS / JS</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600">
              <span>Est. time:</span>
              <select
                value={maxTime}
                onChange={(e) => setMaxTime(e.target.value)}
                className="px-2.5 py-1 text-xs bg-white border border-slate-200 rounded-md text-slate-800"
              >
                <option value="All">Any duration</option>
                <option value="10">&lt;= 10 min</option>
                <option value="15">&lt;= 15 min</option>
                <option value="20">&lt;= 20 min</option>
              </select>
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-slate-600">
              <span>Status:</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-2.5 py-1 text-xs bg-white border border-slate-200 rounded-md text-slate-800"
              >
                <option value="All">All statuses</option>
                <option value="not_started">Not started</option>
                <option value="attempted">Attempted</option>
                <option value="solved">Solved</option>
                <option value="needs_revision">Awaiting revision</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-indigo-700 hover:underline"
          >
            Reset filters
          </button>
        </div>
      </section>

      {/* High-density Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-12 font-mono">#</th>
                <th className="py-3 px-4">Problem</th>
                <th className="py-3 px-4">Category & Topic</th>
                <th className="py-3 px-4">Difficulty</th>
                <th className="py-3 px-4">Runnable</th>
                <th className="py-3 px-4 text-right">Time</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading && problems.length === 0 ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={8} className="py-3 px-4">
                      <div className="h-5 bg-slate-100 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 px-4 text-center text-slate-500">
                    No problems match your current filters.{' '}
                    <button type="button" onClick={resetFilters} className="text-indigo-700 font-medium hover:underline">
                      Clear all filters
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const diffTone =
                    p.difficulty === 'Easy'
                      ? 'text-teal-700'
                      : p.difficulty === 'Medium'
                      ? 'text-amber-700'
                      : 'text-red-700';
                  const statusLabel =
                    p.status === 'solved'
                      ? p.bestAssistance === 'hint_assisted'
                        ? 'Solved (Hint)'
                        : p.bestAssistance === 'solution_revealed'
                        ? 'Solved (Revealed)'
                        : 'Solved'
                      : p.status === 'needs_revision'
                      ? 'Needs revision'
                      : p.status === 'attempted'
                      ? 'Attempted'
                      : 'Not started';
                  const statusTone =
                    p.status === 'solved'
                      ? 'text-emerald-700 font-medium'
                      : p.status === 'needs_revision'
                      ? 'text-amber-700 font-medium'
                      : p.status === 'attempted'
                      ? 'text-indigo-700'
                      : 'text-slate-400';

                  return (
                    <tr
                      key={p.slug}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">
                        {p.id}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => onOpenProblem(p.slug)}
                          className="font-medium text-slate-900 hover:text-indigo-700 text-left"
                        >
                          {p.title}
                        </button>
                        {p.isFeaturedDemo && (
                          <div className="text-xs text-teal-700 mt-0.5">
                            Featured interactive demo
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-xs text-slate-800">{p.category}</div>
                        <div className="text-xs text-slate-500">{p.topic}</div>
                      </td>
                      <td className={`py-3 px-4 text-xs font-semibold ${diffTone}`}>
                        {p.difficulty}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {p.executableLanguages.map((l) => LANGUAGE_LABELS[l] ?? l).join(', ')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {p.estimatedMinutes}m
                      </td>
                      <td className={`py-3 px-4 text-xs whitespace-nowrap ${statusTone}`}>
                        {statusLabel}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenProblem(p.slug)}
                          className="px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 rounded-md"
                        >
                          Solve
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
