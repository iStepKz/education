import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";

type Row = Record<string, unknown>;

type Queryable = {
  query: (text: string, params?: unknown[]) => Promise<{ rows: Row[] }>;
  exec: (text: string) => Promise<unknown>;
  close?: () => Promise<void>;
};

const globalDb = globalThis as typeof globalThis & {
  istepDb?: Promise<Queryable>;
  istepDbQueue?: Promise<unknown>;
};

function databaseUrl() {
  return process.env.DATABASE_URL?.trim() ?? "";
}

export function databaseConfigured() {
  const url = databaseUrl();
  if (!url) return false;
  if (url.startsWith("pglite:")) {
    return process.env.NODE_ENV !== "production" && process.env.VERCEL !== "1";
  }
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

async function openDatabase(): Promise<Queryable> {
  const url = databaseUrl();
  if (!databaseConfigured()) {
    throw new Error("database_unavailable");
  }
  if (url.startsWith("pglite:")) {
    const { PGlite } = await import("@electric-sql/pglite");
    const target = url.slice("pglite:".length);
    if (target && target !== "memory") await mkdir(path.dirname(path.resolve(target)), { recursive: true });
    const db = target === "memory" || target === "" ? new PGlite() : new PGlite(path.resolve(target));
    await db.waitReady;
    return {
      query: (text, params) => db.query(text, params),
      exec: (text) => db.exec(text),
      close: () => db.close(),
    };
  }
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: url, max: 5 });
  return {
    query: (text, params) => pool.query(text, params),
    exec: async (text) => {
      await pool.query(text);
    },
    close: () => pool.end(),
  };
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = (globalDb.istepDbQueue ?? Promise.resolve()).then(task, task);
  globalDb.istepDbQueue = run.then(() => undefined, () => undefined);
  return run;
}

async function migrate(db: Queryable) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  const applied = await db.query("SELECT id FROM schema_migrations");
  const done = new Set(applied.rows.map(row => String(row.id)));
  const users = await db.query("SELECT to_regclass('public.users') AS name");
  if (!users.rows[0]?.name) {
    const foundation = await readFile(path.join(process.cwd(), "db/migrations/001_foundation.sql"), "utf8");
    await db.exec(foundation);
    await db.query("INSERT INTO schema_migrations (id) VALUES ($1) ON CONFLICT DO NOTHING", ["001_foundation"]);
    done.add("001_foundation");
  } else if (!done.has("001_foundation")) {
    await db.query("INSERT INTO schema_migrations (id) VALUES ($1) ON CONFLICT DO NOTHING", ["001_foundation"]);
    done.add("001_foundation");
  }
  if (!done.has("002_auth")) {
    const auth = await readFile(path.join(process.cwd(), "db/migrations/002_auth.sql"), "utf8");
    await db.exec(auth);
    await db.query("INSERT INTO schema_migrations (id) VALUES ($1)", ["002_auth"]);
  }
}

async function ready() {
  if (!globalDb.istepDb) {
    globalDb.istepDb = openDatabase().then(async db => {
      await migrate(db);
      return db;
    }).catch(error => {
      globalDb.istepDb = undefined;
      throw error;
    });
  }
  return globalDb.istepDb;
}

async function run<T extends Row = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  const db = await ready();
  const result = await db.query(text, params);
  return result.rows as T[];
}

export async function query<T extends Row = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  return enqueue(() => run<T>(text, params));
}

export async function queryOne<T extends Row = Row>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export async function withTransaction<T>(task: (tx: {
  query: typeof query;
  queryOne: typeof queryOne;
}) => Promise<T>): Promise<T> {
  return enqueue(async () => {
    const db = await ready();
    await db.query("BEGIN");
    const tx = {
      query: run,
      queryOne: async <T extends Row = Row>(text: string, params: unknown[] = []): Promise<T | null> => {
        const rows = await run<T>(text, params);
        return rows[0] ?? null;
      },
    };
    try {
      const result = await task(tx);
      await db.query("COMMIT");
      return result;
    } catch (error) {
      await db.query("ROLLBACK");
      throw error;
    }
  });
}

export async function closeDatabase() {
  const pending = globalDb.istepDb;
  globalDb.istepDb = undefined;
  if (!pending) return;
  const db = await pending.catch(() => null);
  await db?.close?.();
}
