import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/global.css', 'utf8');
const ids = (file: string) => (parse(readFileSync(file, 'utf8')) as { id: string }[]).map((x) => x.id);
const colour = (name: string) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))?.[1] ?? '';

function hue(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  if (!range) return 180;
  const sixth = max === r ? (g - b) / range : max === g ? 2 + (b - r) / range : 4 + (r - g) / range;
  return (sixth * 60 + 360) % 360;
}

// Red, orange and brown mean something is wrong, so no subject or line of jobs may use them.
describe('subject colours', () => {
  const names = [
    ...ids('content/areas.yaml'),
    // Exams use the ink colour and have no line on the map.
    ...ids('content/families.yaml').filter((id) => id !== 'exams').map((id) => `l-${id}`),
  ];
  it.each(names)('%s does not look like a warning', (name) => {
    expect(colour(name), 'has a colour').toMatch(/^#/);
    expect(hue(colour(name))).toBeGreaterThan(60);
    expect(hue(colour(name))).toBeLessThan(340);
  });
  it('would catch the warning colour itself', () => expect(hue(colour('warn'))).toBeLessThan(60));
});
