import { describe, expect, it } from 'vitest';
import { loadContent, checkContent } from '../src/lib/content';
import { compareTopics, matches, parseLists } from '../src/lib/catalogue';
import { examDrills } from '../src/lib/exams';
import { reading } from '../src/lib/reading';
import { normalise } from '../src/lib/search';
import { repoTerms } from '../src/lib/repos';
import { repoShelfSchema } from '../src/lib/schema';

const c = loadContent();
const topics = c.repoShelves.flatMap(s => s.topics);

describe('Study catalogues', () => {
  it('covers each practice resource exactly once with a distinct exercise', () => {
    const exercises = c.practiceGroups.flatMap(g => Object.entries(g.drills));
    expect(exercises.map(([id]) => id).sort()).toEqual(c.resources.filter(r => r.medium === 'practice').map(r => r.id).sort());
    expect(new Set(exercises.map(([, task]) => task.question)).size).toBe(exercises.length);
    const group = c.practiceGroups[0];
    const changed = { ...group, drills: { ...group.drills } };
    delete changed.drills[group.resources[0]];
    expect(checkContent({ ...c, practiceGroups: [changed, ...c.practiceGroups.slice(1)] })).toContain('Missing exercise for ' + group.resources[0]);
  });
  it('has a reading prompt for every topic and a worked question for every exam', () => {
    expect(Object.keys(reading).sort()).toEqual(topics.map(t => t.id).sort());
    expect(Object.keys(examDrills).sort()).toEqual(c.roles.filter(r => r.kind === 'exam').map(r => r.id).sort());
    for (const drill of [...Object.values(reading), ...Object.values(examDrills)]) {
      expect(drill.question.trim()).toBeTruthy();
      expect(drill.answer.trim()).toBeTruthy();
    }
  });
  it('matches the owner, language and starting file within one repository', () => {
    for (const t of topics) for (const r of t.repos) {
      const query = normalise([r.repo, r.language, r.start[0].path].join(' ')).split(' ');
      expect(matches(normalise(repoTerms(t, r)), query)).toBe(true);
    }
    expect(matches('python', ['python', 'typescript'])).toBe(false);
  });
  it('rejects impossible review months, unsafe paths and invalid posting counts', () => {
    const shelf = structuredClone(c.repoShelves[0]);
    const r = shelf.topics[0].repos[0];
    const original = r.start[0].path;
    for (const path of ['../root', './', 'a//b', '/root', 'a/../b']) {
      r.start[0].path = path;
      expect(repoShelfSchema.safeParse(shelf).success).toBe(false);
    }
    r.start[0].path = original;
    r.checked = '2026-13';
    expect(repoShelfSchema.safeParse(shelf).success).toBe(false);
    const role = c.roles.find(r => r.posting)!;
    const roles = c.roles.map(r => r === role ? { ...role, posting: { ...role.posting!, tagged: role.posting!.listings + 1 } } : r);
    expect(checkContent({ ...c, roles })).toContain('Invalid listing counts for ' + role.id);
  });
  it('compares the actual variant targets, preserving each side’s order', () => {
    for (const variant of c.roles.filter(r => r.variantOf)) {
      const base = c.roles.find(r => r.id === variant.variantOf)!;
      const { left, both, right } = compareTopics(base.tiers.hire, variant.tiers.hire);
      expect([...left, ...both].sort()).toEqual([...base.tiers.hire].sort());
      expect([...right, ...both].sort()).toEqual([...variant.tiers.hire].sort());
      expect(left.some(id => right.includes(id))).toBe(false);
    }
  });
  it('tolerates malformed storage and deduplicates saved items', () => {
    expect(parseLists('{').done.size).toBe(0);
    expect(parseLists(null).saved.size).toBe(0);
    const lists = parseLists('{"saved":["org/project",1,null,"org/project"],"done":false}');
    expect([...lists.saved]).toEqual(['org/project']);
    expect(lists.done.size).toBe(0);
  });
});
