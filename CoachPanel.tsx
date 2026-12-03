import React from 'react';
import {
  ChevronRight,
  GitBranch,
  HelpCircle,
  Layers,
  PlayCircle,
  Send,
  Terminal,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import { apiFetch } from '../lib/api';

interface FlowchartStep {
  id: string;
  kind: string;
  label: string;
  detail: string;
}

interface CoachMessage {
  id: string;
  role: 'student' | 'coach' | 'error';
  label: string;
  text: string;
  flowchart?: {
    title: string;
    summary: string;
    steps: FlowchartStep[];
  };
}

interface CoachPanelProps {
  problemSlug: string;
  language: string;
  code: string;
  selectedLineNumber: number;
  selectedLineText: string;
  syntaxWarning: string | null;
  lastExecution: {
    verdict?: string;
    failingInput?: string;
    expected?: string;
    actual?: string;
    error?: string;
  } | null;
  disabledInRankedMode: boolean;
  onHintUsed: (level: number, hintSummary: string) => void;
  onCollapse?: () => void;
}

const HINT_LEVEL_NAMES = [
  '1. Guiding Question',
  '2. Edge Case',
  '3. Core Concept',
  '4. Relevant Syntax / API',
  '5. Visual Solution Outline',
];

export function CoachPanel({
  problemSlug,
  language,
  code,
  selectedLineNumber,
  selectedLineText,
  syntaxWarning,
  lastExecution,
  disabledInRankedMode,
  onHintUsed,
  onCollapse,
}: CoachPanelProps) {
  const [messages, setMessages] = React.useState<CoachMessage[]>([]);
  const [nextHintLevel, setNextHintLevel] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [chatInput, setChatInput] = React.useState('');

  React.useEffect(() => {
    setMessages([]);
    setNextHintLevel(1);
  }, [problemSlug]);

  async function requestCoach(
    mode:
      | 'hint'
      | 'explain_line'
      | 'dry_run'
      | 'data_structure'
      | 'flowchart'
      | 'similar_solved'
      | 'syntax_check'
      | 'chat',
    label: string,
    customMessage?: string
  ) {
    if (disabledInRankedMode || loading) return;
    setLoading(true);
    const reqLevel = mode === 'hint' ? Math.min(5, nextHintLevel) : undefined;

    setMessages((prev) => [
      ...prev,
      {
        id: 'stu_' + Date.now(),
        role: 'student',
        label,
        text: customMessage || label,
      },
    ]);

    try {
      const res = await apiFetch<{
        mode: string;
        text: string;
        hintLevel?: number;
        flowchart?: { title: string; summary: string; steps: FlowchartStep[] };
      }>('/api/coach/assist', {
        method: 'POST',
        body: JSON.stringify({
          problemSlug,
          mode,
          language,
          code,
          hintLevel: reqLevel,
          selectedLineNumber,
          selectedLineText,
          customMessage,
          lastExecution,
          contestMode: disabledInRankedMode ? 'ranked' : 'practice',
        }),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: 'cch_' + Date.now(),
          role: 'coach',
          label:
            mode === 'hint' && reqLevel
              ? `Gemini Coach · Hint ${HINT_LEVEL_NAMES[reqLevel - 1]}`
              : `Gemini Coach · ${label}`,
          text: res.text,
          flowchart: res.flowchart,
        },
      ]);

      if (mode === 'hint' && reqLevel) {
        onHintUsed(reqLevel, res.text.slice(0, 180));
        setNextHintLevel((l) => Math.min(5, l + 1));
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: 'err_' + Date.now(),
          role: 'error',
          label: 'Gemini Coach Error',
          text: err?.message ?? 'Could not reach Gemini Live Coach.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleChatSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q) return;
    setChatInput('');
    requestCoach('chat', 'Question', q);
  }

  return (
    <aside
      aria-label="Gemini Live Coach"
      className="flex flex-col h-full bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Gemini Live Coach</h2>
          <p className="text-xs text-slate-500">
            {disabledInRankedMode
              ? 'Disabled during Ranked Mode'
              : `Next hint: ${HINT_LEVEL_NAMES[Math.min(4, nextHintLevel - 1)]}`}
          </p>
        </div>
        {onCollapse && (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Collapse Gemini Coach"
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 rounded-md"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {disabledInRankedMode ? (
        <div className="p-5 text-sm text-slate-600 space-y-2">
          <p className="font-medium text-slate-900">Ranked Contest Rules Active</p>
          <p>
            Gemini hints, line explanations, and flowcharts are disabled during Ranked mode. Switch to Practice mode if you want interactive coaching.
          </p>
        </div>
      ) : (
        <>
          {/* Immediate Syntax Alert (only when clear syntax error detected!) */}
          {syntaxWarning && (
            <div className="mx-3 mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <div className="flex-1 min-w-0">
                <div className="font-semibold">Syntax error detected</div>
                <div className="font-mono mt-0.5 break-words">{syntaxWarning}</div>
                <button
                  type="button"
                  onClick={() => requestCoach('syntax_check', 'Check syntax error')}
                  className="mt-1.5 text-red-700 font-semibold underline"
                >
                  Ask Gemini how to fix syntax
                </button>
              </div>
            </div>
          )}

          {/* Quick Coaching Actions */}
          <div className="p-3 border-b border-slate-100 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                requestCoach('hint', `Give me a hint (Level ${nextHintLevel})`)
              }
              className="col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Give me a hint ({HINT_LEVEL_NAMES[Math.min(4, nextHintLevel - 1)]})
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                requestCoach('explain_line', `Explain line ${selectedLineNumber}`)
              }
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-md whitespace-nowrap truncate"
            >
              <Terminal className="w-3.5 h-3.5 shrink-0" />
              Explain line {selectedLineNumber}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => requestCoach('dry_run', 'Show a dry run')}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-md whitespace-nowrap"
            >
              <PlayCircle className="w-3.5 h-3.5 shrink-0" />
              Show a dry run
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => requestCoach('data_structure', 'Which data structure fits?')}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-md whitespace-nowrap truncate"
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              Data structure?
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => requestCoach('flowchart', 'Show the flowchart')}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-md whitespace-nowrap"
            >
              <GitBranch className="w-3.5 h-3.5 shrink-0" />
              Show flowchart
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => requestCoach('similar_solved', 'Show a similar solved example')}
              className="col-span-2 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 disabled:opacity-50 rounded-md"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              Show a similar solved question (keeps current solution hidden)
            </button>
          </div>

          {/* Coaching Stream */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-sm">
            {messages.length === 0 ? (
              <div className="text-xs text-slate-500 space-y-2 py-2">
                <p>
                  Gemini reads your current code and latest test results. It guides you progressively without revealing copy-paste solutions during an active attempt.
                </p>
                <p>
                  Run your tests first or click <span className="font-medium text-slate-700">Give me a hint</span> when you want targeted direction.
                </p>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-lg p-3 text-xs leading-relaxed ${
                    m.role === 'student'
                      ? 'bg-slate-100 text-slate-700 ml-4'
                      : m.role === 'error'
                      ? 'bg-red-50 border border-red-200 text-red-800'
                      : 'bg-indigo-50/60 border border-indigo-100 text-slate-800'
                  }`}
                >
                  <div className="font-semibold text-[11px] text-slate-500 mb-1">
                    {m.label}
                  </div>
                  {m.flowchart ? (
                    <div className="space-y-2">
                      <div className="font-semibold text-slate-900">{m.flowchart.title}</div>
                      <p className="text-slate-600">{m.flowchart.summary}</p>
                      <div className="space-y-1.5 pt-1">
                        {m.flowchart.steps.map((step, idx) => (
                          <div key={step.id || idx} className="flex flex-col items-stretch">
                            <div
                              className={`p-2 rounded-md border text-xs ${
                                step.kind === 'decision'
                                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                                  : step.kind === 'end'
                                  ? 'bg-teal-50 border-teal-200 text-teal-950'
                                  : 'bg-white border-slate-200 text-slate-900'
                              }`}
                            >
                              <div className="font-semibold">
                                {idx + 1}. {step.label}
                              </div>
                              <div className="text-slate-600 mt-0.5">{step.detail}</div>
                            </div>
                            {idx < m.flowchart!.steps.length - 1 && (
                              <div className="text-center text-slate-400 text-xs leading-none py-0.5">
                                ↓
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="whitespace-pre-wrap">{m.text}</div>
                  )}
                </div>
              ))
            )}
            {loading && (
              <div className="text-xs text-indigo-700 font-medium animate-pulse px-1">
                Gemini Coach is analyzing your code and test output...
              </div>
            )}
          </div>

          {/* Chat Input */}
          <form onSubmit={handleChatSubmit} className="p-3 border-t border-slate-200 flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about your logic or failing case..."
              aria-label="Ask Gemini Live Coach"
              className="flex-1 min-w-0 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-indigo-600"
            />
            <button
              type="submit"
              disabled={loading || !chatInput.trim()}
              aria-label="Send message to Gemini Coach"
              className="px-3 py-1.5 text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-lg"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </>
      )}
    </aside>
  );
}
