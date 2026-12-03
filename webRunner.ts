export interface WebCheckResult {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
  error?: string;
}

export function buildPreviewHtml(html: string, css: string, js: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>${css}</style>
</head>
<body>
${html}
<script>
try {
${js}
} catch (err) {
  const pre = document.createElement('pre');
  pre.style.color = '#b91c1c';
  pre.style.padding = '8px';
  pre.textContent = 'Runtime error: ' + (err && err.message ? err.message : String(err));
  document.body.appendChild(pre);
}
</script>
</body>
</html>`;
}

function buildProbeIframeDoc(
  slug: string,
  html: string,
  css: string,
  js: string,
  runId: string,
  viewportCheck?: { id: string; expectedCols: number }
): string {
  const probeScript = `
  (async function() {
    const results = [];
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    try {
      ${
        slug === 'responsive-product-grid' && viewportCheck
          ? `
          const grid = document.getElementById('product-grid');
          if (!grid) {
            results.push({ id: ${JSON.stringify(viewportCheck.id)}, label: 'Grid check', passed: false, detail: 'Missing #product-grid element.' });
          } else {
            const style = getComputedStyle(grid);
            const cols = style.gridTemplateColumns.trim().split(/\\s+/).filter(Boolean).length;
            const passed = cols === ${viewportCheck.expectedCols};
            results.push({
              id: ${JSON.stringify(viewportCheck.id)},
              label: 'Viewport ' + window.innerWidth + 'px',
              passed,
              detail: 'Measured ' + cols + ' grid column(s) at ' + window.innerWidth + 'px (expected ${viewportCheck.expectedCols}).'
            });
          }
        `
          : slug === 'accessible-signup-form'
          ? `
          const form = document.getElementById('signup-form');
          const email = document.getElementById('email');
          const pw = document.getElementById('password');
          const emailLabel = document.querySelector('label[for="email"]');
          const pwLabel = document.querySelector('label[for="password"]');
          results.push({
            id: 'labels',
            label: 'Labels',
            passed: Boolean(emailLabel && pwLabel && email && pw),
            detail: emailLabel && pwLabel ? 'Programmatic <label for> elements found.' : 'Missing label[for="email"] or label[for="password"].'
          });
          if (form && email && pw) {
            email.value = 'student@codelens.edu';
            pw.value = 'short';
            form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
            await sleep(30);
            const alerts = Array.from(document.querySelectorAll('[role="alert"], [aria-live]')).map((el) => el.textContent.trim()).join(' ');
            const preserved = email.value === 'student@codelens.edu';
            const pwInvalid = pw.getAttribute('aria-invalid') === 'true' || alerts.toLowerCase().includes('8') || alerts.toLowerCase().includes('password');
            results.push({
              id: 'invalid_pw',
              label: 'Short password & preserve email',
              passed: preserved && pwInvalid && alerts.length > 0,
              detail: preserved ? (pwInvalid ? 'Email preserved and password error announced.' : 'Expected password error feedback or aria-invalid="true".') : 'Valid email value was lost after failed submit.'
            });

            email.value = 'not-an-email';
            pw.value = 'validpass123';
            form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
            await sleep(30);
            const emailAlerts = Array.from(document.querySelectorAll('[role="alert"], [aria-live]')).map((el) => el.textContent.trim()).join(' ');
            const emailInvalid = email.getAttribute('aria-invalid') === 'true' || emailAlerts.toLowerCase().includes('email');
            results.push({
              id: 'invalid_email',
              label: 'Invalid email',
              passed: emailInvalid && emailAlerts.length > 0,
              detail: emailInvalid ? 'Invalid email rejected with accessible feedback.' : 'Invalid email was not flagged.'
            });

            email.value = 'student@codelens.edu';
            pw.value = 'validpass123';
            form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
            await sleep(30);
            const statusText = (document.getElementById('form-status')?.textContent || '').trim();
            const ok = statusText.length > 0 && email.getAttribute('aria-invalid') !== 'true' && pw.getAttribute('aria-invalid') !== 'true';
            results.push({
              id: 'valid_submit',
              label: 'Valid submit',
              passed: ok,
              detail: ok ? 'Valid form succeeded: "' + statusText + '".' : 'Expected success status in #form-status and cleared aria-invalid.'
            });
          }
        `
          : slug === 'debounced-search'
          ? `
          const input = document.getElementById('search-input');
          const list = document.getElementById('results-list');
          const getItems = () => Array.from(list ? list.querySelectorAll('li') : []).map((li) => li.textContent.trim());
          if (!input || !list) {
            results.push({ id: 'debounce_wait', label: 'Setup', passed: false, detail: 'Missing #search-input or #results-list.' });
          } else {
            const initialCount = getItems().length;
            input.value = 'G';
            input.dispatchEvent(new Event('input', { bubbles: true }));
            await sleep(40);
            input.value = 'GR';
            input.dispatchEvent(new Event('input', { bubbles: true }));
            await sleep(40);
            input.value = 'GRA';
            input.dispatchEvent(new Event('input', { bubbles: true }));
            await sleep(90);
            const midItems = getItems();
            results.push({
              id: 'debounce_wait',
              label: 'Debounce delay',
              passed: midItems.length === initialCount,
              detail: midItems.length === initialCount ? 'Did not filter prematurely during rapid input.' : 'Filtered too early (' + midItems.length + ' items at 90ms; expected 300ms debounce).'
            });
            await sleep(290);
            const filtered = getItems();
            const matched = filtered.length === 1 && filtered[0].toLowerCase() === 'graphs';
            results.push({
              id: 'debounce_apply',
              label: 'Filtered after 300ms',
              passed: matched,
              detail: 'After 300ms pause, list contains: ' + JSON.stringify(filtered)
            });
            input.value = '';
            input.dispatchEvent(new Event('input', { bubbles: true }));
            await sleep(360);
            const restored = getItems();
            results.push({
              id: 'clear_restore',
              label: 'Clear restores all',
              passed: restored.length === 6,
              detail: 'After clearing input, ' + restored.length + ' items rendered (expected 6).'
            });
          }
        `
          : slug === 'sortable-expense-table'
          ? `
          const btn = document.getElementById('sort-amount');
          const tbody = document.getElementById('expense-body');
          const readRows = () => Array.from(tbody ? tbody.querySelectorAll('tr') : []).map((tr) => {
            const cells = tr.querySelectorAll('td');
            return { item: (cells[0]?.textContent || '').trim(), amount: (cells[1]?.textContent || '').trim() };
          });
          if (!btn || !tbody) {
            results.push({ id: 'sort_asc', label: 'Setup', passed: false, detail: 'Missing #sort-amount or #expense-body.' });
          } else {
            btn.click();
            await sleep(30);
            const ascRows = readRows();
            const ascAmounts = ascRows.map((r) => r.amount);
            const ascOk = JSON.stringify(ascAmounts) === JSON.stringify(['₹9', '₹80', '₹80', '₹100']);
            results.push({
              id: 'sort_asc',
              label: 'Numeric ascending',
              passed: ascOk,
              detail: 'Ascending amounts: ' + ascAmounts.join(', ')
            });
            const ascItems = ascRows.map((r) => r.item);
            const tieAscOk = ascItems.indexOf('Notebook') < ascItems.indexOf('Coffee');
            results.push({
              id: 'tie_asc',
              label: 'Stable tie order',
              passed: ascOk && tieAscOk,
              detail: 'Ascending items: ' + ascItems.join(', ')
            });
            btn.click();
            await sleep(30);
            const descRows = readRows();
            const descAmounts = descRows.map((r) => r.amount);
            const descItems = descRows.map((r) => r.item);
            const descOk = JSON.stringify(descAmounts) === JSON.stringify(['₹100', '₹80', '₹80', '₹9']) && descItems.indexOf('Notebook') < descItems.indexOf('Coffee');
            results.push({
              id: 'sort_desc',
              label: 'Numeric descending + stable ties',
              passed: descOk,
              detail: 'Descending: ' + descRows.map((r) => r.item + ' (' + r.amount + ')').join(', ')
            });
          }
        `
          : ''
      }
    } catch (err) {
      results.push({ id: 'runtime', label: 'Runtime', passed: false, detail: err && err.message ? err.message : String(err), error: String(err) });
    }
    window.parent.postMessage({ type: 'codelens-web-eval', runId: ${JSON.stringify(runId)}, results }, '*');
  })();
  `;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>${css}</style>
</head>
<body>
${html}
<script>${js}</script>
<script>${probeScript}</script>
</body>
</html>`;
}

function runSingleIframeProbe(
  srcDoc: string,
  runId: string,
  widthPx: number
): Promise<WebCheckResult[]> {
  return new Promise((resolve) => {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.style.position = 'fixed';
    iframe.style.left = '-9999px';
    iframe.style.top = '0';
    iframe.style.width = `${widthPx}px`;
    iframe.style.height = '600px';
    iframe.style.border = '0';

    let settled = false;
    const cleanup = () => {
      window.removeEventListener('message', onMsg);
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve([{ id: 'timeout', label: 'Evaluation timeout', passed: false, detail: 'Web sandbox timed out.' }]);
    }, 3500);

    const onMsg = (ev: MessageEvent) => {
      if (ev.source !== iframe.contentWindow) return;
      if (ev.data?.type === 'codelens-web-eval' && ev.data?.runId === runId) {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        cleanup();
        resolve(ev.data.results ?? []);
      }
    };

    window.addEventListener('message', onMsg);
    iframe.srcdoc = srcDoc;
    document.body.appendChild(iframe);
  });
}

export async function evaluateWebTaskInSandbox(
  slug: string,
  html: string,
  css: string,
  js: string
): Promise<WebCheckResult[]> {
  if (slug === 'responsive-product-grid') {
    const specs = [
      { id: 'w375', width: 375, expectedCols: 1 },
      { id: 'w768', width: 768, expectedCols: 2 },
      { id: 'w1024', width: 1024, expectedCols: 3 },
      { id: 'w599', width: 599, expectedCols: 1 },
    ];
    const all: WebCheckResult[] = [];
    for (const s of specs) {
      const runId = `${slug}_${s.id}_${Math.random().toString(36).slice(2)}`;
      const doc = buildProbeIframeDoc(slug, html, css, js, runId, {
        id: s.id,
        expectedCols: s.expectedCols,
      });
      const res = await runSingleIframeProbe(doc, runId, s.width);
      all.push(...res);
    }
    return all;
  }

  const runId = `${slug}_${Math.random().toString(36).slice(2)}`;
  const doc = buildProbeIframeDoc(slug, html, css, js, runId);
  return runSingleIframeProbe(doc, runId, 900);
}
