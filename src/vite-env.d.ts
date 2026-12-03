/// <reference types="vite/client" />

declare module 'sql.js' {
  const initSqlJs: (config?: { locateFile?: (file: string) => string }) => Promise<{
    Database: new () => {
      run: (sql: string) => void;
      exec: (sql: string) => Array<{ columns: string[]; values: unknown[][] }>;
      close: () => void;
    };
  }>;
  export default initSqlJs;
}

declare module 'sql.js/dist/sql-wasm.wasm?url' {
  const url: string;
  export default url;
}
