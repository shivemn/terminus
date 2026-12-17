import { progress, record } from './designProgress';

type Step = { edges: string[]; nodes: string[]; reverse: string[] };
type Data = { ends: Record<string, [string, string]>; flows: Array<{ id: string; steps: Step[] }> };
type Point = { x: number; y: number };
const NS = 'http://www.w3.org/2000/svg';

// Prefer the midpoint. Move along the path or just beside it when a label
// or an earlier badge occupies that space. Work in viewBox units at any zoom.
function place(origin: Point, path: SVGPathElement | undefined, bounds: DOMRect,
  labels: DOMRect[], taken: Point[]): Point {
  const clear = ({x, y}: Point) => x >= 14 && y >= 14 && x <= bounds.width-14 && y <= bounds.height-14 &&
    !taken.some(p => Math.hypot(p.x-x, p.y-y) < 27) &&
    !labels.some(b => Math.hypot(Math.max(b.x-x, 0, x-b.x-b.width), Math.max(b.y-y, 0, y-b.y-b.height)) < 15);
  if (clear(origin)) return origin;
  if (path) {
    const length = path.getTotalLength();
    for (const ratio of [.35, .65, .2, .8, .1, .9]) {
      const pt = path.getPointAtLength(length * ratio);
      if (clear(pt)) return pt;
    }
  }
  for (let r = 12; r <= 144; r += 8) {
    for (let i = 0; i < 12; i++) {
      const pt = { x: origin.x + r * Math.cos(i*Math.PI/6), y: origin.y + r * Math.sin(i*Math.PI/6) };
      if (clear(pt)) return pt;
    }
  }
  return origin;
}

export function initDiagram(root: HTMLElement) {
  const id = root.dataset.dia!;
  const data: Data = JSON.parse(root.querySelector('script[type="application/json"]')!.textContent!);
  const svg = root.querySelector('svg')!;
  const canvas = root.querySelector<HTMLElement>('.canvas')!;
  const marker = (on: boolean) => 'url(#' + (on ? 'ahon-' : 'ah-') + id + ')';
  const wires = new Map([...svg.querySelectorAll<SVGPathElement>('[data-edge]')].map(p => [p.dataset.edge!, p]));
  const boxes = new Map([...svg.querySelectorAll<SVGElement>('[data-node]')].map(n => [n.dataset.node!, n]));
  const labels = [...svg.querySelectorAll<SVGTextElement>('[data-label]')];
  const badges = svg.querySelector<SVGGElement>('.badges')!;
  const panels = [...root.querySelectorAll<HTMLElement>('[data-steps]')];
  const switches = [...root.querySelectorAll<HTMLButtonElement>('[data-flow]')];
  const previous = root.querySelector<HTMLButtonElement>('[data-prev]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-next]')!;
  const all = root.querySelector<HTMLButtonElement>('[data-all]')!;
  const live = root.querySelector('.live')!;
  const initial = progress(id);
  const url = new URL(location.href);
  const requested = url.searchParams.get('flow') ?? initial.flow;
  let flow = data.flows.find(f => f.id === requested) ?? data.flows[0]!;
  const wanted = url.searchParams.has('flow') ? Number(url.searchParams.get('step')) - 1 : initial.step;
  let selected = wanted != null && flow.steps[wanted] ? wanted : -1;
  const positions = new Map<string, Point[]>();

  function points() {
    const cached = positions.get(flow.id);
    if (cached) return cached;
    const textBounds = [...svg.querySelectorAll<SVGTextElement>('text:not(.badge text)')].map(t => t.getBBox());
    const taken: Point[] = [];
    for (const step of flow.steps) {
      const wire = wires.get(step.edges[0]!);
      let point: Point;
      if (wire) point = wire.getPointAtLength(wire.getTotalLength()/2);
      else {
        const box = boxes.get(step.nodes[0]!)!.querySelector('rect')!.getBBox();
        point = { x: box.x + box.width - 4, y: box.y };
      }
      taken.push(place(point, wire, svg.viewBox.baseVal, textBounds, taken));
    }
    positions.set(flow.id, taken);
    return taken;
  }

  function paint(index: number, centre = false) {
    const current = flow.steps[index];
    const visible = new Set(flow.steps.flatMap(s => s.edges));
    const active = new Set((current ? [current] : flow.steps).flatMap(s =>
      [...s.nodes, ...s.edges.flatMap(e => data.ends[e]!) ]));
    for (const [key, node] of boxes) node.classList.toggle('dim', !active.has(key));
    for (const [key, wire] of wires) {
      const hot = current?.edges.includes(key);
      const backwards = current?.reverse.includes(key);
      const on = visible.has(key);
      wire.setAttribute('class', 'wire' + (hot ? ' hot' : !on ? ' off' : current ? '' : ' on') + (backwards ? ' reverse' : ''));
      const arrow = marker(!!hot || (on && !current));
      wire.setAttribute('marker-end', backwards ? 'none' : arrow);
      wire.setAttribute('marker-start', backwards || (!hot && wire.dataset.two) ? arrow : 'none');
    }
    for (const label of labels) label.classList.toggle('off', !(current ? current.edges.includes(label.dataset.label!) : visible.has(label.dataset.label!)));
    badges.replaceChildren();
    points().forEach(({x,y}, i) => {
      if (current && i !== index) return;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'badge');
      g.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      const circle = document.createElementNS(NS, 'circle');
      circle.setAttribute('r', '12');
      const text = document.createElementNS(NS, 'text');
      text.setAttribute('y', '1');
      text.textContent = String(i+1);
      g.append(circle, text);
      badges.append(g);
      if (centre && current) canvas.scrollLeft = x * svg.clientWidth / svg.viewBox.baseVal.width - canvas.clientWidth / 2;
    });
  }

  function show(index: number, persist = true) {
    selected = index;
    for (const b of switches) b.setAttribute('aria-pressed', String(b.dataset.flow === flow.id));
    for (const panel of panels) {
      panel.hidden = panel.dataset.steps !== flow.id;
      for (const li of panel.querySelectorAll('li')) {
        const active = !panel.hidden && Number(li.dataset.step) === index;
        li.classList.toggle('active', active);
        const button = li.querySelector('button')!;
        if (active) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
        if (active) live.textContent = 'Step ' + (index + 1) + ' of ' + flow.steps.length + '. ' + button.querySelector('.step-copy')!.firstChild!.textContent + ' ' + button.querySelector('small')!.textContent;
      }
    }
    previous.disabled = index <= 0;
    next.disabled = index === flow.steps.length - 1;
    next.textContent = index < 0 ? 'Start' : 'Next';
    all.disabled = index < 0;
    if (index < 0) {
      canvas.scrollLeft = 0;
      live.textContent = 'All ' + flow.steps.length + ' steps';
    }
    paint(index, true);
    if (!persist) return;
    const address = new URL(location.href);
    address.searchParams.set('flow', flow.id);
    if (index >= 0) address.searchParams.set('step', String(index + 1));
    else address.searchParams.delete('step');
    history.replaceState(history.state, '', address);
    record(id, { flow: flow.id, step: index });
  }

  for (const b of switches) b.addEventListener('click', () => {
    flow = data.flows.find(f => f.id === b.dataset.flow)!;
    show(-1);
  });
  for (const li of root.querySelectorAll<HTMLElement>('li[data-step]')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(li.querySelector('.step-copy')!);
    li.append(button);
    const index = Number(li.dataset.step);
    li.addEventListener('click', () => show(index));
    li.addEventListener('mouseenter', () => {
      if (matchMedia('(hover: hover) and (min-width: 1151px)').matches) paint(index);
    });
    li.addEventListener('mouseleave', () => paint(selected));
  }
  previous.addEventListener('click', () => show(selected - 1));
  next.addEventListener('click', () => show(selected + 1));
  all.addEventListener('click', () => show(-1));
  for (const el of root.querySelectorAll<HTMLElement>('.flowbar,.controls,.tip')) el.hidden = false;
  show(selected, false);
  document.fonts.ready.then(() => { positions.clear(); paint(selected, true); });
  new ResizeObserver(() => paint(selected, true)).observe(canvas);
}
