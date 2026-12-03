import React from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  languageLabel: string;
  selectedLine: number;
  onSelectLine: (lineNumber: number, lineText: string) => void;
  pasteRestricted?: boolean;
  onPasteBlocked?: () => void;
  onRunShortcut?: () => void;
  ariaLabel?: string;
}

export function CodeEditor({
  value,
  onChange,
  languageLabel,
  selectedLine,
  onSelectLine,
  pasteRestricted = false,
  onPasteBlocked,
  onRunShortcut,
  ariaLabel = 'Code editor',
}: CodeEditorProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const gutterRef = React.useRef<HTMLDivElement | null>(null);
  const internalClipboardRef = React.useRef<string>('');

  const lines = React.useMemo(() => value.split('\n'), [value]);

  function syncScroll() {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }

  function updateCursorLine(el: HTMLTextAreaElement) {
    const pos = el.selectionStart ?? 0;
    const lineNum = el.value.slice(0, pos).split('\n').length;
    const allLines = el.value.split('\n');
    onSelectLine(lineNum, allLines[lineNum - 1] ?? '');
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onRunShortcut?.();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = value.slice(0, start) + '  ' + value.slice(end);
      onChange(next);
      window.requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
      });
    }
  }

  function handleCopyOrCut(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const el = e.currentTarget;
    const selected = el.value.slice(el.selectionStart, el.selectionEnd);
    if (selected) internalClipboardRef.current = selected;
  }

  function handlePaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    if (!pasteRestricted) return;
    const text = e.clipboardData.getData('text');
    // Allow internal workspace copy-paste while blocking external clipboard paste in ranked mode
    if (text && text === internalClipboardRef.current) {
      return;
    }
    e.preventDefault();
    onPasteBlocked?.();
  }

  return (
    <div className="flex flex-col h-full bg-[#0F172A] text-slate-100 rounded-lg overflow-hidden border border-slate-800">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#1E293B] border-b border-slate-700/80 text-xs text-slate-300">
        <span className="font-mono">{languageLabel}</span>
        <span className="text-slate-400 font-mono tabular-nums">
          Line {selectedLine} · Click a line number to ask Gemini to explain it
        </span>
      </div>

      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-11 shrink-0 bg-[#0B1220] border-r border-slate-800 py-3 text-right select-none overflow-hidden font-mono text-xs leading-6 text-slate-500 tabular-nums"
        >
          {lines.map((lineText, idx) => {
            const num = idx + 1;
            const active = num === selectedLine;
            return (
              <button
                key={num}
                type="button"
                tabIndex={-1}
                onClick={() => onSelectLine(num, lineText)}
                className={`block w-full pr-2.5 text-right transition-colors ${
                  active ? 'text-teal-300 bg-slate-800/80 font-semibold' : 'hover:text-slate-300'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>

        {/* Monospace Editable Surface */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            updateCursorLine(e.currentTarget);
          }}
          onClick={(e) => updateCursorLine(e.currentTarget)}
          onKeyUp={(e) => updateCursorLine(e.currentTarget)}
          onKeyDown={handleKeyDown}
          onScroll={syncScroll}
          onCopy={handleCopyOrCut}
          onCut={handleCopyOrCut}
          onPaste={handlePaste}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label={ariaLabel}
          className="flex-1 w-full h-full resize-none bg-[#0F172A] text-slate-100 font-mono text-[13px] leading-6 px-3.5 py-3 focus:outline-none editor-scroll whitespace-pre overflow-auto caret-teal-400"
        />
      </div>
    </div>
  );
}
