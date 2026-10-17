import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { getPgPool } from "./pool";
import * as schema from "./schema";

export type AppDatabase = NodePgDatabase<typeof schema>;

let db: AppDatabase | null = null;

export function getDb(): AppDatabase {
  const pool = getPgPool();
  if (!pool) {
    throw new Error("DATABASE_URL is not configured");
  }
  if (!db) {
    db = drizzle(pool, { schema });
  }
  return db;
}

export function resetDbForTests(): void {
  db = null;
}
