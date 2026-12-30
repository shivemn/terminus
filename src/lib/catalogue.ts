import { normalise } from './search';

export type Lists = { saved: Set<string>; done: Set<string> };
export const listKey = (kind: string) => 'terminus:catalogue:' + kind;

export function parseLists(raw: string | null): Lists {
  const ids = (value: unknown) => new Set<string>(Array.isArray(value)
    ? value.filter((id): id is string => typeof id === 'string' && id.length > 0) : []);
  try {
    const value = JSON.parse(raw ?? 'null');
    return { saved: ids(value?.saved), done: ids(value?.done) };
  } catch {
    return { saved: new Set(), done: new Set() };
  }
}

export function matches(text: string, words: string[]) {
  return words.every(word => text.includes(word));
}

export function compareTopics(left: string[], right: string[]) {
  return {
    both: left.filter(topic => right.includes(topic)),
    left: left.filter(topic => !right.includes(topic)),
    right: right.filter(topic => !left.includes(topic)),
  };
}

export function catalogue() {
  const root = document.querySelector<HTMLElement>('[data-catalogue]')!;
  const key = listKey(root.dataset.catalogue!);
  const notice = root.querySelector<HTMLElement>('[data-storage]')!;
  const savedLink = document.querySelector<HTMLElement>('[data-saved-link]');
  if (savedLink) savedLink.hidden = false;
  let temporary = false;
  const warn = () => {
    temporary = true;
    notice.hidden = false;
  };
  const read = () => {
    try { return parseLists(localStorage.getItem(key)); }
    catch { warn(); return parseLists(null); }
  };
  let lists = read();
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('button[data-list]')];
  function syncButtons() {
    for (const button of buttons) {
      const active = lists[button.dataset.list as keyof Lists].has(button.dataset.id!);
      button.setAttribute('aria-pressed', String(active));
      button.textContent = active ? button.dataset.on! : button.dataset.off!;
      button.setAttribute('aria-label', button.textContent + ': ' + button.dataset.name);
      button.hidden = false;
    }
  }

  const form = root.querySelector('form');
  const entries = [...document.querySelectorAll<HTMLElement>('[data-entry]')].map(el => ({
    el, id: el.dataset.entry!, types: el.dataset.type?.split(' '), language: el.dataset.language, roles: el.dataset.roles?.split(' '),
    text: normalise(el.dataset.text ?? ''), skills: el.dataset.skills?.split('|') ?? [],
  }));
  const sections = [...document.querySelectorAll<HTMLElement>('[data-section]')];
  const headings = sections.map(section => section.querySelector<HTMLElement>('[data-heading]'));
  const labels = headings.map(heading => heading?.textContent);
  const clusters = [...document.querySelectorAll<HTMLElement>('[data-cluster]')];
  const controls = [...(form?.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select') ?? [])];
  const query = new URLSearchParams(location.search);
  for (const control of controls) {
    const requested = query.get(control.name);
    if (requested) control.value = requested;
    if (control instanceof HTMLSelectElement && control.selectedIndex < 0) control.selectedIndex = 0;
  }
  const facets = () => Object.fromEntries(controls.map(field => [field.name, field.value.trim()]));
  function apply() {
    syncButtons();
    if (!form) return;
    const { q, type, language, role, status } = facets();
    const words = normalise(q).split(' ').filter(Boolean);
    const filtering = !!(words.length || type || language || role || status);
    document.documentElement.classList.toggle('filtering', filtering);
    let shown = 0;
    for (const { el, id, text, types, language: lang, roles, skills } of entries) {
      const show = matches(text, words) && (!type || types?.includes(type) === true) && (!language || lang === language)
        && (!role || roles?.includes(role) === true)
        && (!status || (status === 'todo' ? !lists.done.has(id) : lists[status as keyof Lists].has(id)));
      el.hidden = !show;
      if (show) shown++;
      el.classList.toggle('marked', lists.done.has(id));
      el.classList.toggle('pinned', lists.saved.has(id));
      const reason = el.querySelector<HTMLElement>('[data-match]');
      if (reason) {
        const matching = show && words.length ? skills.filter(s => words.some(w => normalise(s).includes(w))) : [];
        reason.textContent = matching.join(', ');
        reason.hidden = !matching.length;
      }
    }
    for (const cluster of clusters) {
      const hits = cluster.querySelectorAll('[data-entry]:not([hidden])').length;
      cluster.hidden = !hits;
      const count = cluster.querySelector('[data-total]');
      if (count) count.textContent = hits + (hits === 1 ? ' repo' : ' repos');
      const more = cluster.querySelector<HTMLButtonElement>('[data-more]');
      if (more) {
        const folded = !filtering && more.getAttribute('aria-expanded') !== 'true';
        for (const extra of cluster.querySelectorAll<HTMLElement>('[data-extra]')) {
          if (!filtering) extra.hidden = folded;
        }
        more.hidden = filtering;
        more.textContent = folded ? '+' + more.dataset.more + ' more' : 'Show fewer';
      }
      const variants = cluster.querySelector<HTMLElement>('[data-titles]');
      if (variants) variants.hidden = !variants.querySelector('[data-entry]:not([hidden])');
    }
    for (const [index, section] of sections.entries()) {
      const count = section.querySelectorAll('[data-entry]:not([hidden])').length;
      section.hidden = !count;
      const heading = headings[index];
      if (heading) heading.textContent = filtering ? count + ' matching' : labels[index]!;
      const chip = document.querySelector<HTMLElement>('[data-jump="' + section.id + '"]');
      if (chip) {
        chip.hidden = !count;
        chip.querySelector('b')!.textContent = filtering ? String(count) : chip.dataset.total!;
      }
    }
    const result = form.querySelector('output')!;
    result.textContent = !shown ? 'No matches. Try a shorter search or clear the filters.'
      : (filtering ? shown + ' of ' : '') + entries.length + ' ' + root.dataset.unit;
  }
  function update() {
    const url = new URL(location.href);
    for (const [name, value] of Object.entries(facets())) {
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    if (url.href !== location.href) {
      url.hash = '';
      history.replaceState(history.state, '', url);
    }
    apply();
  }
  form?.addEventListener('input', update);
  form?.addEventListener('submit', event => event.preventDefault());
  form?.addEventListener('reset', () => {
    requestAnimationFrame(() => { update(); controls[0].focus(); });
  });
  document.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button[data-list],button[data-more]');
    if (!button) return;
    if (button.hasAttribute('data-more')) {
      button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'));
    } else {
      if (!temporary) lists = read();
      const set = lists[button.dataset.list as keyof Lists];
      const id = button.dataset.id!;
      if (!set.delete(id)) set.add(id);
      try {
        localStorage.setItem(key, JSON.stringify({ saved: [...lists.saved], done: [...lists.done] }));
      } catch { warn(); }
    }
    apply();
    if (!button.getClientRects().length) controls[0]?.focus({ preventScroll: true });
  });
  const refresh = () => {
    if (!temporary) lists = read();
    apply();
  };
  window.addEventListener('storage', e => { if (!e.key || e.key === key) refresh(); });
  window.addEventListener('pageshow', refresh);
  apply();
  if (form) form.hidden = false;
}
