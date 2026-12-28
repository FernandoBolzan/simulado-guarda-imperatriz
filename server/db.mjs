// SQLite local (node:sqlite, embutido no Node 24 — sem dependência externa).
// O arquivo vive em DATA_DIR (volume persistente na Coolify); sem ele,
// o ranking zeraria a cada deploy.

import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const dataDir = process.env.DATA_DIR || join(process.cwd(), "data");
mkdirSync(dataDir, { recursive: true });
const dbPath = join(dataDir, "app.db");

export const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    name_key TEXT NOT NULL,
    score REAL NOT NULL,
    correct INTEGER NOT NULL,
    total INTEGER NOT NULL,
    duration_sec INTEGER NOT NULL,
    breakdown TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_attempts_name_key ON attempts(name_key);
`);

export function allAttemptsDesc() {
  return db.prepare("SELECT * FROM attempts ORDER BY id DESC").all();
}

export function allAttempts() {
  return db.prepare("SELECT * FROM attempts").all();
}

export function insertAttempt({ name, nameKey, score, correct, total, durationSec, breakdown }) {
  const stmt = db.prepare(
    "INSERT INTO attempts (name, name_key, score, correct, total, duration_sec, breakdown, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  );
  const info = stmt.run(
    name,
    nameKey,
    score,
    correct,
    total,
    durationSec,
    JSON.stringify(breakdown),
    Date.now(),
  );
  return Number(info.lastInsertRowid);
}

export function attemptsByNameKey(nameKey) {
  return db
    .prepare("SELECT * FROM attempts WHERE name_key = ? ORDER BY id DESC")
    .all(nameKey);
}
