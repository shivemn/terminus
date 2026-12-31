/**
 * Helpers for the Designs pages: level names.
 */
import type { Design } from './schema';

export const LEVELS: Array<{ id: Design['level']; title: string; note: string }> = [
  { id: 'starter', title: 'Starter', note: 'Follow one request and learn why each part is there.' },
  { id: 'core', title: 'Core', note: 'See how services share data, handle retries and recover from failures.' },
  { id: 'advanced', title: 'Advanced', note: 'Explore trade-offs in systems with heavy traffic, strict deadlines or complex coordination.' },
];

/** A design's name for tiles and cards: "Design a URL shortener" becomes "URL shortener". */
export const shortTitle = (d: Pick<Design, 'title'>) => {
  const t = d.title.replace(/^Design (a |an |the )?/i, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Where the Designs page suggests starting, in order. */
export const START_WITH = ['url-shortener', 'rate-limiter', 'chat', 'news-feed', 'upi-payments'];

export function designTerms(d: Design) {
  return [...d.like, d.lesson.term, ...d.decisions.map(x => x.title),
    ...d.diagram.nodes.map(n => n.name), ...d.flows.map(f => f.name)].join(' ');
}

export function designStops(d: Design) {
  return [...new Set([...d.stops, ...d.diagram.nodes.flatMap(n => n.stop ? [n.stop] : [])])];
}

export function diagramProblems(d: Design) {
  const problems: string[] = [];
  const { nodes, edges, width, height } = d.diagram;
  const points = new Map(nodes.map(n => [n.id, n]));
  const used = new Set<string>();
  const active = new Set<string>();
  for (const flow of d.flows) for (const step of flow.steps) {
    step.nodes.forEach(n => active.add(n));
    step.edges.forEach(e => used.add(e));
    for (const id of step.reverse) {
      if (!step.edges.includes(id) || !edges.find(e => e.id === id)?.two) {
        problems.push(flow.id + ' has invalid reverse traversal ' + id);
      }
    }
  }
  for (const edge of edges) {
    const { id, from, to, pts } = edge;
    if (!used.has(id)) problems.push('unused connection ' + id);
    if (from === to) problems.push('self connection ' + id);
    for (const key of [from, to]) {
      active.add(key);
      const n = points.get(key);
      const [x, y] = key === from ? pts[0]! : pts[pts.length - 1]!;
      if (!n || Math.abs(x - n.x) > (n.w ?? 180) / 2 + 2 || Math.abs(y - n.y) > 35)
        problems.push(id + ' does not meet ' + key);
    }
    if (pts.some(([x,y], i) => x < 0 || y < 0 || x > width || y > height ||
        (i > 0 && x === pts[i-1]![0] && y === pts[i-1]![1]))) problems.push('invalid path ' + id);
  }
  // A label past the edge of the drawing is cut off. Letters are at least this wide on average.
  for (const { id, label: l } of edges) if (l) {
    const w = l.text.length * 5.8;
    const left = l.anchor === 'start' ? l.x : l.anchor === 'end' ? l.x - w : l.x - w / 2;
    if (left < 0 || left + w > width) problems.push('label cut off ' + id);
  }
  for (const n of nodes) {
    if (!active.has(n.id)) problems.push('unused node ' + n.id);
    if (Math.min(n.x, width - n.x) < (n.w ?? 180) / 2 || Math.min(n.y, height - n.y) < 33)
      problems.push('outside drawing ' + n.id);
  }
  return problems;
}
