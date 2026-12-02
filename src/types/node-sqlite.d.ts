declare module "node:sqlite" {
  export type SQLInputValue = string | number | bigint | Uint8Array | null;

  export interface StatementSync {
    all(...namedOrPositionalParams: SQLInputValue[]): Record<string, unknown>[];
    get(...namedOrPositionalParams: SQLInputValue[]): Record<string, unknown> | undefined;
    run(...namedOrPositionalParams: SQLInputValue[]): { changes: number | bigint; lastInsertRowid: number | bigint };
  }

  export class DatabaseSync {
    constructor(location: string);
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    close(): void;
  }
}
