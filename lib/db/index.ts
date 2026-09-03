import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

// Single SQLite file at the project root. Override with DATABASE_URL if set.
// ponytail: one file, no pool, no config — right for a local, single-user app.
const sqlite = new Database(process.env.DATABASE_URL ?? "reverie.db");
sqlite.pragma("journal_mode = WAL"); // safer concurrent reads/writes

export const db = drizzle(sqlite, { schema });
