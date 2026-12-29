import { describe, expect, it } from 'vitest';
import { checkContent, loadContent } from '../src/lib/content';
import { exerciseId } from '../src/lib/lessons';
import type { Table } from '../src/lib/schema';
import { runSql } from '../scripts/lesson-sql';

const c = loadContent();

describe.each(Object.entries(c.lessons))('%s lessons', (id, set) => {
  const same = (at: string, table: Table | undefined, sql: string, columns?: string[]) =>
    expect(table, `${at}: run "npm run lessons" to write its result`).toEqual(runSql(set, sql, columns));

  it('shows the tables as they are', () => {
    for (const t of set.data.tables) same(t, set.data.rows[t], `SELECT * FROM ${t} ORDER BY id`);
  });

  it.each(set.lessons)('$topic: every query gives the result shown', ({ topic, example, mistake, check }) => {
    same(`${topic} example`, example.result, example.sql, example.columns);
    if (check.sql) same(`${topic} check`, check.result, check.sql, check.columns);
    if (mistake.error) expect(() => runSql(set, mistake.sql)).toThrow();
    else same(`${topic} mistake`, mistake.result, mistake.sql, mistake.columns);
    same(`${topic} fix`, mistake.fixed, mistake.fix, mistake.columns);
    // A mistake has to be one: the fix must change the answer.
    expect(mistake.fixed).not.toEqual(mistake.result);
  });

  it('answers the checkpoint correctly', () => {
    for (const q of set.checkpoint.questions) if (q.sql) same(q.ask, q.result, q.sql, q.columns);
  });

  it('matches the stop, and gets harder', () => {
    expect(checkContent(c).filter((p) => p.startsWith(`lessons/${id}`))).toEqual([]);
    const reversed = structuredClone(c);
    reversed.lessons[id]!.lessons[0]!.practise.reverse();
    expect(checkContent(reversed).join()).toContain('should get harder');
    const missing = structuredClone(c);
    missing.lessons[id]!.lessons.pop();
    expect(checkContent(missing).join()).toContain('must match what the stop covers');
  });

  it('gives every exercise its own tick', () => {
    const ids = [...set.lessons.flatMap((l) => l.practise), ...set.interview.questions].map(exerciseId);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
