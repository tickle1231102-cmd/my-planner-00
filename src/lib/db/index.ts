import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import { mkdir } from "fs/promises";
import { dirname } from "path";
import * as schema from "./schema";
import { seedCategories } from "./seed";

let client: Client | null = null;
let db: LibSQLDatabase<typeof schema> | null = null;
let initialized = false;

function getDatabaseUrl(): string {
  return process.env.DATABASE_URL ?? "file:./data/app.db";
}

async function getClient(): Promise<Client> {
  if (!client) {
    const url = getDatabaseUrl();
    if (url.startsWith("file:")) {
      const filePath = url.replace("file:", "");
      await mkdir(dirname(filePath), { recursive: true });
    }
    client = createClient({ url });
  }
  return client;
}

async function execute(sql: string): Promise<void> {
  const c = await getClient();
  await c.execute(sql);
}

export async function ensureDb(): Promise<LibSQLDatabase<typeof schema>> {
  if (!db) {
    const c = await getClient();
    db = drizzle(c, { schema });
  }

  if (!initialized) {
    await execute(`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name_ko TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      )
    `);
    await execute(`
      CREATE TABLE IF NOT EXISTS sub_categories (
        id TEXT PRIMARY KEY,
        category_id TEXT NOT NULL REFERENCES categories(id),
        name TEXT NOT NULL,
        slug TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1
      )
    `);
    await execute(`
      CREATE TABLE IF NOT EXISTS records (
        id TEXT PRIMARY KEY,
        content TEXT NOT NULL,
        content_type TEXT NOT NULL DEFAULT 'text',
        category_id TEXT REFERENCES categories(id),
        sub_category_id TEXT REFERENCES sub_categories(id),
        ai_confidence REAL,
        ai_status TEXT NOT NULL DEFAULT 'pending',
        ai_reason TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);
    await seedCategories(db);
    initialized = true;
  }

  return db;
}

export function getDb(): LibSQLDatabase<typeof schema> {
  if (!db) {
    throw new Error("Database not initialized. Call ensureDb() first.");
  }
  return db;
}
