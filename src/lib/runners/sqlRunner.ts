import initSqlJs from 'sql.js';
import sqlWasmUrl from 'sql.js/dist/sql-wasm.wasm?url';

let sqlPromise: Promise<any> | null = null;

function getSqlEngine() {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: () => sqlWasmUrl,
    });
  }
  return sqlPromise;
}

export interface SqlExecutionResult {
  id: string;
  label: string;
  columns: string[];
  rows: unknown[][];
  error?: string;
  runtimeMs: number;
}

export interface SqlTablePreview {
  tableName: string;
  columns: string[];
  rows: unknown[][];
}

export async function inspectSqlSchemaTables(setupSql: string): Promise<SqlTablePreview[]> {
  const SQL = await getSqlEngine();
  const db = new SQL.Database();
  try {
    db.run(setupSql);
    const tablesRes = db.exec(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
    );
    const names = (tablesRes[0]?.values ?? []).map((r: unknown[]) => String(r[0]));
    const previews: SqlTablePreview[] = [];
    for (const name of names) {
      const safeName = name.replace(/"/g, '""');
      const res = db.exec(`SELECT * FROM "${safeName}" LIMIT 25;`);
      previews.push({
        tableName: name,
        columns: res[0]?.columns ?? [],
        rows: res[0]?.values ?? [],
      });
    }
    return previews;
  } finally {
    db.close();
  }
}

export async function runSqlAgainstDatasets(
  query: string,
  datasets: Array<{ id: string; label: string; setupSql: string }>
): Promise<SqlExecutionResult[]> {
  const SQL = await getSqlEngine();
  const results: SqlExecutionResult[] = [];

  for (const ds of datasets) {
    const db = new SQL.Database();
    const t0 = performance.now();
    try {
      db.run(ds.setupSql);
      const trimmed = query.trim();
      if (!trimmed) {
        results.push({
          id: ds.id,
          label: ds.label,
          columns: [],
          rows: [],
          error: 'SQL query is empty.',
          runtimeMs: 1,
        });
        continue;
      }
      const execOut = db.exec(trimmed);
      const lastResult = execOut[execOut.length - 1];
      const runtimeMs = Math.max(1, Math.round(performance.now() - t0));
      results.push({
        id: ds.id,
        label: ds.label,
        columns: lastResult?.columns ?? [],
        rows: lastResult?.values ?? [],
        runtimeMs,
      });
    } catch (err: any) {
      const runtimeMs = Math.max(1, Math.round(performance.now() - t0));
      results.push({
        id: ds.id,
        label: ds.label,
        columns: [],
        rows: [],
        error: err?.message ?? 'SQL execution failed.',
        runtimeMs,
      });
    } finally {
      db.close();
    }
  }

  return results;
}
