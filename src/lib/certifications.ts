/**
 * Certificates: grouping them for the Certifications page, and picking the
 * ones for a job. Job titles use their route's list.
 */
import type { Certification, Role } from './schema';

const GROUPS: Array<{ id: Certification['group']; title: string }> = [
  { id: 'cloud', title: 'Cloud and DevOps' },
  { id: 'systems', title: 'Linux and networks' },
  { id: 'security', title: 'Security' },
  { id: 'data-ai', title: 'Data and AI' },
  { id: 'software', title: 'Programming' },
  { id: 'enterprise', title: 'Enterprise software' },
  { id: 'platforms', title: 'Business platforms' },
  { id: 'hardware', title: 'Electronics and chips' },
  { id: 'finance', title: 'Finance and actuarial' },
  { id: 'business', title: 'Marketing and business' },
  { id: 'product', title: 'Product and project work' },
];

export const feeLabels = {
  free: 'Free', exam: 'Exam fee', subscription: 'Subscription', programme: 'Multi-stage',
} satisfies Record<Certification['cost'], string>;

const byCost = (a: Certification, b: Certification) =>
  Number(b.cost === 'free') - Number(a.cost === 'free') || a.title.localeCompare(b.title);

export function certificationTerms(x: Certification, roles: readonly Role[]) {
  const related = roles.filter(r => x.routes.includes(r.variantOf ?? r.id));
  return [x.issuer, x.id, x.cost, feeLabels[x.cost], GROUPS.find(g => g.id === x.group)?.title,
    ...x.topics, ...related.map(r => r.title)].join(' ');
}

/** Non-empty groups in page order, free options first within each. */
export function certificationGroups(list: readonly Certification[]) {
  return GROUPS.map((g) => ({ ...g, items: list.filter((x) => x.group === g.id).sort(byCost) })).filter((g) => g.items.length > 0);
}

/** The certificates that help for a job, free ones first. */
export function certificationsFor(role: Pick<Role, 'id' | 'variantOf'>, list: readonly Certification[]): Certification[] {
  const route = role.variantOf ?? role.id;
  return list.filter((x) => x.routes.includes(route)).sort(byCost);
}

// Earliest issuer price check in the current catalogue. Refresh after reviewing the full list.
export const PRICE_REVIEW_MONTH = '2026-11';
