/**
 * `npm run lessons` runs every query in content/lessons/ and writes the result
 * next to it, so nobody works one out by hand. Read the diff before you commit:
 * a changed result means the query no longer says what the lesson says it does.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { parseDocument, isMap, isSeq, isScalar, type YAMLMap } from 'yaml';
import type { Table } from '../src/lib/schema';
import { runSql } from './lesson-sql';

const dir = 'content/lessons/';
for (const file of readdirSync(dir).filter((f) => f.endsWith('.yaml'))) {
  const doc = parseDocument(readFileSync(dir + file, 'utf8'));
  const set = doc.toJS();
  const node = (t: Table) => {
    const n = doc.createNode(t) as YAMLMap;
    const columns = n.get('columns', true);
    const rows = n.get('rows', true);
    if (isSeq(columns)) columns.flow = true;
    if (isSeq(rows)) {
      if (!rows.items.length) rows.flow = true;
      for (const r of rows.items) if (isSeq(r)) r.flow = true;
    }
    return n;
  };
  /** Puts a result straight after the query it belongs to. */
  const put = (map: YAMLMap, after: string, key: string, table: Table) => {
    map.delete(key);
    const at = map.items.findIndex((p) => isScalar(p.key) && p.key.value === after);
    map.items.splice(at + 1, 0, doc.createPair(key, node(table)));
  };
  const fill = (map: unknown) => {
    if (!isMap(map) || !map.has('sql')) return;
    const m = map as YAMLMap;
    const q = m.toJS(doc);
    if (!q.error) put(m, 'sql', 'result', runSql(set, q.sql, q.columns));
    if (q.fix) put(m, 'fix', 'fixed', runSql(set, q.fix, q.columns));
  };
  const lessons = doc.get('lessons');
  if (isSeq(lessons)) for (const l of lessons.items) for (const part of ['example', 'mistake', 'check']) fill((l as YAMLMap).get(part));
  const questions = doc.getIn(['checkpoint', 'questions']);
  if (isSeq(questions)) questions.items.forEach(fill);
  const rows = doc.createNode({}) as YAMLMap;
  for (const t of set.data.tables) rows.set(t, node(runSql(set, `SELECT * FROM ${t} ORDER BY id`)));
  doc.setIn(['data', 'rows'], rows);
  writeFileSync(dir + file, doc.toString({ lineWidth: 0 }));
  console.log(`${file}: results written`);
}
