declare module 'sql.js' {
  interface SqlJsStatic {
    Database: new (data?: ArrayLike<number>) => SqlDatabase
  }

  interface SqlDatabase {
    run(sql: string, params?: unknown[]): void
    exec(sql: string, params?: unknown[]): SqlExecResult[]
    export(): Uint8Array
    close(): void
  }

  interface SqlExecResult {
    columns: string[]
    values: unknown[][]
  }

  export default function initSqlJs(config?: Record<string, unknown>): Promise<SqlJsStatic>
}
