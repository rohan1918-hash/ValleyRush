import "server-only";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { Pool } from "pg";
import { getDatabaseUrl } from "../env";

export type SqlParam = string | number | boolean | null;

interface DbAdapter {
  kind: "postgres" | "sqlite";
  query<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): Promise<T[]>;
  queryOne<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): Promise<T | null>;
  execute(sql: string, params?: SqlParam[]): Promise<void>;
  execRaw(sql: string): Promise<void>;
}

/**
 * Converts PostgreSQL-style numbered placeholders ($1, $2, ...) to positional `?`
 * placeholders and expands the matching parameter array for node:sqlite.
 */
function translatePgToSqlite(sql: string, params: SqlParam[] = []): {
  sqliteSql: string;
  sqliteParams: SQLInputValue[];
} {
  const sqliteParams: SQLInputValue[] = [];
  const sqliteSql = sql.replace(/\$(\d+)/g, (_match, indexStr: string) => {
    const idx = Number(indexStr) - 1;
    const raw = params[idx] ?? null;
    if (typeof raw === "boolean") {
      sqliteParams.push(raw ? 1 : 0);
    } else {
      sqliteParams.push(raw as SQLInputValue);
    }
    return "?";
  });
  return { sqliteSql, sqliteParams };
}

function resolveWritableSqlitePath(): string {
  const explicitPath = process.env.SQLITE_PATH?.trim();
  if (explicitPath) return explicitPath;

  const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
  if (isServerless) {
    return path.join(os.tmpdir(), "valley-rush-data", "valley-rush.db");
  }

  return path.join(process.cwd(), "data", "valley-rush.db");
}

class SqliteAdapter implements DbAdapter {
  kind = "sqlite" as const;
  private db: DatabaseSync;

  constructor(filePath: string) {
    let resolvedPath = filePath;
    if (resolvedPath !== ":memory:") {
      try {
        fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
      } catch (err) {
        const tmpPath = path.join(os.tmpdir(), "valley-rush-data", "valley-rush.db");
        console.warn(
          `[db] Cannot create SQLite directory at ${path.dirname(resolvedPath)} (${err instanceof Error ? err.message : String(err)}); falling back to ${tmpPath}`
        );
        try {
          fs.mkdirSync(path.dirname(tmpPath), { recursive: true });
          resolvedPath = tmpPath;
        } catch {
          resolvedPath = ":memory:";
        }
      }
    }
    this.db = new DatabaseSync(resolvedPath);
    if (resolvedPath !== ":memory:") {
      this.db.exec("PRAGMA journal_mode = WAL;");
    }
    this.db.exec("PRAGMA foreign_keys = ON;");
  }

  async query<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): Promise<T[]> {
    const { sqliteSql, sqliteParams } = translatePgToSqlite(sql, params);
    const stmt = this.db.prepare(sqliteSql);
    return stmt.all(...sqliteParams) as T[];
  }

  async queryOne<T = Record<string, unknown>>(
    sql: string,
    params: SqlParam[] = []
  ): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] ?? null;
  }

  async execute(sql: string, params: SqlParam[] = []): Promise<void> {
    const { sqliteSql, sqliteParams } = translatePgToSqlite(sql, params);
    const stmt = this.db.prepare(sqliteSql);
    stmt.run(...sqliteParams);
  }

  async execRaw(sql: string): Promise<void> {
    this.db.exec(sql);
  }
}

class PostgresAdapter implements DbAdapter {
  kind = "postgres" as const;
  private pool: Pool;

  constructor(connectionString: string) {
    const isLocal =
      connectionString.includes("localhost") ||
      connectionString.includes("127.0.0.1") ||
      connectionString.includes("sslmode=disable");
    const allowUnverified = connectionString.includes("sslmode=no-verify");
    this.pool = new Pool({
      connectionString,
      ssl: isLocal ? undefined : { rejectUnauthorized: !allowUnverified },
      max: 10,
    });
  }

  async query<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): Promise<T[]> {
    const result = await this.pool.query(sql, params);
    return result.rows as T[];
  }

  async queryOne<T = Record<string, unknown>>(
    sql: string,
    params: SqlParam[] = []
  ): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] ?? null;
  }

  async execute(sql: string, params: SqlParam[] = []): Promise<void> {
    await this.pool.query(sql, params);
  }

  async execRaw(sql: string): Promise<void> {
    await this.pool.query(sql);
  }
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  status TEXT NOT NULL DEFAULT 'active',
  email_verified INTEGER NOT NULL DEFAULT 0,
  preferences_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS email_verifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS password_resets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  price REAL,
  currency TEXT NOT NULL DEFAULT 'QAR',
  show_price INTEGER NOT NULL DEFAULT 1,
  availability TEXT NOT NULL DEFAULT 'in_stock',
  featured INTEGER NOT NULL DEFAULT 0,
  image_url TEXT NOT NULL,
  specs_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY,
  hero_title TEXT NOT NULL,
  hero_subtitle TEXT NOT NULL,
  brand_intro_title TEXT NOT NULL,
  brand_intro_body TEXT NOT NULL,
  ordering_announcement TEXT NOT NULL,
  apk_url TEXT NOT NULL DEFAULT '',
  apk_version TEXT NOT NULL DEFAULT '',
  apk_notes TEXT NOT NULL DEFAULT '',
  support_phone TEXT NOT NULL,
  support_email TEXT NOT NULL,
  support_hours TEXT NOT NULL,
  banner_text TEXT NOT NULL DEFAULT '',
  banner_enabled INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_limit_buckets (
  bucket_key TEXT PRIMARY KEY,
  request_count INTEGER NOT NULL,
  reset_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS background_jobs (
  id TEXT PRIMARY KEY,
  job_type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  last_error TEXT NOT NULL DEFAULT '',
  run_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
`;

const INDEXES_SQL = `
CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_featured_created ON products(featured, created_at);
CREATE INDEX IF NOT EXISTS idx_products_cat_avail ON products(category_id, availability);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_sort_name ON categories(sort_order, name);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);
CREATE INDEX IF NOT EXISTS idx_contact_status ON contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_created_at ON contact_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_created_at ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_jobs_status_run_at ON background_jobs(status, run_at);
`;

declare global {
  var __vrDbAdapter: DbAdapter | undefined;
  var __vrDbInitPromise: Promise<void> | undefined;
}

function getOrCreateAdapter(): DbAdapter {
  if (!globalThis.__vrDbAdapter) {
    const dbUrl = getDatabaseUrl();
    if (dbUrl) {
      globalThis.__vrDbAdapter = new PostgresAdapter(dbUrl);
    } else {
      const sqlitePath = resolveWritableSqlitePath();
      globalThis.__vrDbAdapter = new SqliteAdapter(sqlitePath);
    }
  }
  return globalThis.__vrDbAdapter;
}

export async function getDb(): Promise<DbAdapter> {
  const adapter = getOrCreateAdapter();
  if (!globalThis.__vrDbInitPromise) {
    globalThis.__vrDbInitPromise = (async () => {
      await adapter.execRaw(SCHEMA_SQL);
      await adapter.execRaw(INDEXES_SQL);
      const { seedDatabaseIfEmpty } = await import("./seed");
      await seedDatabaseIfEmpty(adapter);
    })().catch((err) => {
      globalThis.__vrDbInitPromise = undefined;
      throw err;
    });
  }
  await globalThis.__vrDbInitPromise;
  return adapter;
}

export type { DbAdapter };
