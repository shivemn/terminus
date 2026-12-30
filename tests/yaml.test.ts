import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { parse } from 'yaml';

/** `{ ask: One, two }` parses as ask "One" and an empty key "two", so half the text silently goes missing. */
function cutShort(value: unknown): string[] {
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([k, v]) => [...(v === null && k.includes(' ') ? [k] : []), ...cutShort(v)]);
}

it('has no text cut short at an unquoted comma', () => {
  expect(cutShort(parse('{ ask: One, and two }'))).toEqual(['and two']);
  const files = readdirSync('content', { recursive: true, encoding: 'utf8' }).filter((f) => /\.ya?ml$/.test(f));
  expect(files.length).toBeGreaterThan(20);
  expect(files.flatMap((f) => cutShort(parse(readFileSync(join('content', f), 'utf8'))).map((x) => `${f}: ${x}`))).toEqual([]);
});
