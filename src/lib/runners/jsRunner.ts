import { transform } from 'sucrase';

export interface JsTestCaseInput {
  id: string;
  label: string;
  args: unknown[];
  expected?: unknown;
  hidden?: boolean;
}

export interface JsTestCaseResult {
  id: string;
  label: string;
  actual?: unknown;
  expected?: unknown;
  passed?: boolean;
  logs: string[];
  error?: string;
  timedOut?: boolean;
  runtimeMs: number;
}

const TIMEOUT_MS = 2000;
const MAX_LOG_CHARS = 4000;

export function transpileIfTypeScript(code: string, language: string): { jsCode: string; syntaxError?: string } {
  try {
    if (language === 'typescript') {
      const out = transform(code, { transforms: ['typescript'] });
      return { jsCode: out.code };
    }
    // Quick syntax check via Function constructor parsing (does NOT execute code!)
    new Function(code);
    return { jsCode: code };
  } catch (err: any) {
    return { jsCode: code, syntaxError: err?.message ?? 'Syntax error in code.' };
  }
}

function buildWorkerScript(jsCode: string, functionName: string, harnessType: string): string {
  // Runs strictly inside an isolated browser Web Worker with zero DOM or server access.
  return `
"use strict";
const MAX_LOGS = ${MAX_LOG_CHARS};
let logBuffer = [];
let logChars = 0;
const console = {
  log: (...args) => {
    const line = args.map((a) => {
      try { return typeof a === 'string' ? a : JSON.stringify(a); } catch { return String(a); }
    }).join(' ');
    if (logChars < MAX_LOGS) {
      logBuffer.push(line.slice(0, MAX_LOGS - logChars));
      logChars += line.length;
    }
  },
  warn: (...args) => console.log(...args),
  error: (...args) => console.log(...args),
};

function buildLinkedList(arr) {
  let head = null, tail = null;
  for (const val of arr) {
    const node = { val, next: null };
    if (!head) { head = node; tail = node; }
    else { tail.next = node; tail = node; }
  }
  return head;
}

function serializeLinkedList(head) {
  const out = [];
  const seen = new Set();
  let cur = head;
  while (cur !== null && cur !== undefined) {
    if (seen.has(cur) || out.length > 100000) {
      throw new Error('Cycle detected in returned linked list.');
    }
    seen.add(cur);
    out.push(cur.val);
    cur = cur.next;
  }
  return out;
}

function buildBinaryTree(arr) {
  if (!arr || !arr.length || arr[0] === null) return null;
  const root = { val: arr[0], left: null, right: null };
  const queue = [root];
  let i = 1;
  while (queue.length && i < arr.length) {
    const node = queue.shift();
    if (i < arr.length && arr[i] !== null && arr[i] !== undefined) {
      node.left = { val: arr[i], left: null, right: null };
      queue.push(node.left);
    }
    i++;
    if (i < arr.length && arr[i] !== null && arr[i] !== undefined) {
      node.right = { val: arr[i], left: null, right: null };
      queue.push(node.right);
    }
    i++;
  }
  return root;
}

// Student code scope
${jsCode}

self.onmessage = function(e) {
  const { args } = e.data;
  logBuffer = [];
  logChars = 0;
  const t0 = performance.now();
  try {
    const harness = ${JSON.stringify(harnessType)};
    const targetName = ${JSON.stringify(functionName)};
    let result;

    if (harness === 'gradebook') {
      if (typeof Gradebook !== 'function') {
        throw new Error('Class Gradebook is not defined.');
      }
      const gb = new Gradebook();
      const ops = args[0] || [];
      const outputs = [];
      for (const op of ops) {
        if (op[0] === 'addScore') gb.addScore(op[1], op[2]);
        else if (op[0] === 'average') outputs.push(gb.average(op[1]));
      }
      result = outputs;
    } else if (harness === 'linked_list') {
      const fn = eval(targetName);
      if (typeof fn !== 'function') throw new Error('Function ' + targetName + ' is not defined.');
      const head = buildLinkedList(args[0] || []);
      const reversed = fn(head);
      result = serializeLinkedList(reversed);
    } else if (harness === 'binary_tree') {
      const fn = eval(targetName);
      if (typeof fn !== 'function') throw new Error('Function ' + targetName + ' is not defined.');
      const root = buildBinaryTree(args[0] || []);
      result = fn(root);
    } else {
      const fn = eval(targetName);
      if (typeof fn !== 'function') throw new Error('Function ' + targetName + ' is not defined.');
      const clonedArgs = structuredClone(args);
      result = fn(...clonedArgs);
    }

    const runtimeMs = Math.max(1, Math.round(performance.now() - t0));
    self.postMessage({ ok: true, actual: result, logs: logBuffer, runtimeMs });
  } catch (err) {
    const runtimeMs = Math.max(1, Math.round(performance.now() - t0));
    self.postMessage({ ok: false, error: err && err.message ? err.message : String(err), logs: logBuffer, runtimeMs });
  }
};
`;
}

function executeSingleCaseInWorker(
  workerUrl: string,
  testCase: JsTestCaseInput
): Promise<JsTestCaseResult> {
  return new Promise((resolve) => {
    const worker = new Worker(workerUrl);
    let settled = false;

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      worker.terminate();
      resolve({
        id: testCase.id,
        label: testCase.label,
        logs: [],
        timedOut: true,
        error: `Time Limit Exceeded (${TIMEOUT_MS}ms). Check for infinite loops or quadratic time complexity.`,
        runtimeMs: TIMEOUT_MS,
      });
    }, TIMEOUT_MS);

    worker.onmessage = (ev) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker.terminate();
      const data = ev.data;
      if (data.ok) {
        resolve({
          id: testCase.id,
          label: testCase.label,
          actual: data.actual,
          expected: testCase.expected,
          logs: data.logs ?? [],
          runtimeMs: data.runtimeMs ?? 1,
        });
      } else {
        resolve({
          id: testCase.id,
          label: testCase.label,
          expected: testCase.expected,
          logs: data.logs ?? [],
          error: data.error,
          runtimeMs: data.runtimeMs ?? 1,
        });
      }
    };

    worker.onerror = (ev) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker.terminate();
      resolve({
        id: testCase.id,
        label: testCase.label,
        expected: testCase.expected,
        logs: [],
        error: ev.message || 'Syntax or runtime error in isolated worker.',
        runtimeMs: 1,
      });
    };

    worker.postMessage({ args: testCase.args });
  });
}

export async function runAlgorithmInSandbox(params: {
  code: string;
  language: string;
  functionName: string;
  harnessType?: string;
  cases: JsTestCaseInput[];
}): Promise<{ results: JsTestCaseResult[]; totalRuntimeMs: number; syntaxError?: string }> {
  const { jsCode, syntaxError } = transpileIfTypeScript(params.code, params.language);
  if (syntaxError) {
    return {
      syntaxError,
      totalRuntimeMs: 0,
      results: params.cases.map((c) => ({
        id: c.id,
        label: c.label,
        logs: [],
        error: `Syntax Error: ${syntaxError}`,
        runtimeMs: 0,
      })),
    };
  }

  const script = buildWorkerScript(jsCode, params.functionName, params.harnessType ?? 'standard');
  const blob = new Blob([script], { type: 'application/javascript' });
  const workerUrl = URL.createObjectURL(blob);

  try {
    const results: JsTestCaseResult[] = [];
    let totalRuntimeMs = 0;
    for (const tc of params.cases) {
      const r = await executeSingleCaseInWorker(workerUrl, tc);
      results.push(r);
      totalRuntimeMs += r.runtimeMs;
    }
    return { results, totalRuntimeMs };
  } finally {
    URL.revokeObjectURL(workerUrl);
  }
}

export function deepEqualClient(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) < 1e-6;
  }
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, idx) => deepEqualClient(v, b[idx]));
  }
  const oa = a as Record<string, unknown>;
  const ob = b as Record<string, unknown>;
  const ka = Object.keys(oa);
  const kb = Object.keys(ob);
  return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(ob, k) && deepEqualClient(oa[k], ob[k]));
}
