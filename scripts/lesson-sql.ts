/** Runs a lesson's SQL on a fresh copy of its practice tables, in SQLite. */
import { createRequire } from 'node:module';
import type { LessonSet, Table } from '../src/lib/schema';

// Loaded this way because Vite drops the node: prefix, and SQLite only exists with it.
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite') as typeof import('node:sqlite');

export function runSql(set: Pick<LessonSet, 'data'>, sql: string, columns?: string[]): Table {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec('PRAGMA foreign_keys = ON');
    db.exec(set.data.setup);
    let result: Table = { columns: [], rows: [] };
    for (const part of sql.split(';').map((s) => s.trim()).filter(Boolean)) {
      const statement = db.prepare(part);
      if (!/^(select|with|explain)\b/i.test(part)) {
        statement.run();
        continue;
      }
      const names = columns ?? statement.columns().map((x) => x.name);
      result = { columns: names, rows: statement.all().map((row) => names.map((n) => row[n] as string | number | null)) };
    }
    return result;
  } finally {
    db.close();
  }
}
