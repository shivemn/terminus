import { ME_KEY, readProgress } from './progress';

interface Study { saved: boolean; topics: string[]; /** Exercises ticked off in the lessons. */ tasks: string[]; current?: string }
const key = (id: string) => 'terminus:tool-study:' + id;
const fallback = new Map<string, Study>();

function warn() {
  const el = document.querySelector<HTMLElement>('[data-tool-warning]');
  if (el) el.hidden = false;
}

export function study(id: string): Study {
  if (fallback.has(id)) return fallback.get(id)!;
  const list = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : []);
  try {
    const raw = JSON.parse(localStorage.getItem(key(id)) || '{}');
    return {
      saved: raw?.saved === true,
      topics: list(raw?.topics),
      tasks: list(raw?.tasks),
      current: typeof raw?.current === 'string' ? raw.current : undefined,
    };
  } catch { return { saved: false, topics: [], tasks: [] }; }
}

export function updateStudy(id: string, patch: Partial<Study>) {
  const next = { ...study(id), ...patch };
  try {
    localStorage.setItem(key(id), JSON.stringify(next));
    fallback.delete(id);
  } catch {
    fallback.set(id, next);
    warn();
  }
}

export function showBookmark(button: HTMLButtonElement, saved: boolean) {
  button.setAttribute('aria-pressed', String(saved));
  button.textContent = saved ? 'Bookmarked' : 'Bookmark';
}

export function bindGuide(root: HTMLElement) {
  const id = root.dataset.toolGuide!;
  const get = (selector: string) => root.querySelector<HTMLButtonElement>(selector)!;
  const save = get('[data-bookmark]');
  const done = get('[data-complete]');
  const topics = [...root.querySelectorAll<HTMLElement>('[data-topic]')];
  const names = topics.map(el => el.dataset.topic!);
  const checks = topics.map(el => el.querySelector<HTMLButtonElement>('[data-check]') ?? el.querySelector('button')!);
  const lesson = (index: number) => topics[index]?.querySelector<HTMLDetailsElement>('details.lesson');
  const tasks = [...root.querySelectorAll<HTMLInputElement>('[data-task]')];
  const previous = get('[data-previous]');
  const next = get('[data-next]');
  const resume = get('[data-resume]');
  const count = root.querySelector('[data-count]')!;
  const position = root.querySelector('[data-position]')!;
  const current = () => {
    const n = Number(new URL(location.href).searchParams.get('topic')) - 1;
    return Number.isInteger(n) && topics[n] ? n : names.indexOf(study(id).current ?? '');
  };

  function refresh() {
    const plan = readProgress();
    const state = study(id);
    const selected = current();
    const known = plan.known.includes(id);
    const complete = plan.done.includes(id);
    showBookmark(save, state.saved);
    done.setAttribute('aria-pressed', String(complete));
    done.disabled = known;
    done.textContent = known ? 'Already known in planner' : complete ? 'Completed' : 'Mark complete';
    count.textContent = names.filter(name => state.topics.includes(name)).length + ' of ' + names.length + ' topics checked';
    previous.disabled = selected <= 0;
    next.disabled = selected === names.length - 1;
    next.textContent = selected < 0 ? 'Start' : 'Next';
    resume.hidden = selected < 0;
    resume.textContent = 'Resume topic ' + (selected + 1);
    position.textContent = selected >= 0 ? (selected + 1) + '. ' + names[selected] : '';
    for (const t of tasks) t.checked = state.tasks.includes(t.dataset.task!);
    topics.forEach((el, i) => {
      const b = checks[i]!;
      const checked = state.topics.includes(names[i]!);
      b.setAttribute('aria-pressed', String(checked));
      b.textContent = checked ? '✓ Checked' : 'Check off';
      el.classList.toggle('current', selected === i);
      el.classList.toggle('ticked', checked);
      const tally = el.querySelector('[data-tally]');
      if (tally) {
        const own = tasks.filter(t => el.contains(t));
        tally.textContent = own.filter(t => state.tasks.includes(t.dataset.task!)).length + ' of ' + own.length + ' exercises';
      }
      if (selected === i) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
  }

  function select(index: number, scroll: boolean, patch: Partial<Study> = {}) {
    if (!topics[index]) return;
    const address = new URL(location.href);
    address.searchParams.set('topic', String(index + 1));
    address.hash = 'covers';
    history.replaceState(history.state, '', address);
    updateStudy(id, { ...patch, current: names[index] });
    refresh();
    const open = lesson(index);
    if (scroll && open) {
      open.open = true;
      topics[index]!.scrollIntoView({ block: 'start' });
    } else if (scroll) {
      const box = topics[index]!.getBoundingClientRect();
      if (box.top < 150 || box.bottom > innerHeight - 10) topics[index]!.scrollIntoView({ block: 'center' });
    }
  }

  checks.forEach((button, index) => button.addEventListener('click', () => {
    const name = names[index]!;
    const ticks = study(id).topics;
    select(index, false, { topics: ticks.includes(name) ? ticks.filter(t => t !== name) : [...ticks, name] });
  }));
  for (const task of tasks) task.addEventListener('change', () => {
    const ticked = study(id).tasks.filter(t => t !== task.dataset.task);
    updateStudy(id, { tasks: task.checked ? [...ticked, task.dataset.task!] : ticked });
    refresh();
  });
  // A link to a lesson opens it, from the checkpoint or from another page.
  const showLesson = () => {
    const index = topics.findIndex(el => el.id && el.id === location.hash.slice(1));
    const open = lesson(index);
    if (!open) return;
    open.open = true;
    topics[index]!.scrollIntoView({ block: 'start' });
  };
  window.addEventListener('hashchange', showLesson);
  const copy = root.querySelector<HTMLButtonElement>('[data-copy]');
  copy?.addEventListener('click', async () => {
    const status = root.querySelector('[data-copied]')!;
    try {
      await navigator.clipboard.writeText(document.getElementById(copy.dataset.copy!)!.textContent!.trim());
      status.textContent = 'Copied.';
    } catch {
      status.textContent = 'Your browser blocked copying. Open the SQL below and copy it from there.';
    }
  });
  previous.addEventListener('click', () => select(current() - 1, true));
  next.addEventListener('click', () => select(current() + 1, true));
  resume.addEventListener('click', () => select(current(), true));
  save.addEventListener('click', () => {
    updateStudy(id, { saved: !study(id).saved });
    refresh();
  });
  done.addEventListener('click', () => {
    const plan = readProgress();
    if (plan.known.includes(id)) return;
    plan.done = plan.done.includes(id) ? plan.done.filter(x => x !== id) : [...plan.done, id];
    try {
      localStorage.setItem(ME_KEY, JSON.stringify(plan));
      window.dispatchEvent(new Event('terminus:tool-change'));
    } catch { warn(); }
    refresh();
  });
  window.addEventListener('storage', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('terminus:planner-change', refresh);
  for (const el of root.querySelectorAll<HTMLElement>('[data-enhance]')) el.hidden = false;
  refresh();
  if (lesson(0) && current() > 0) {
    lesson(0)!.open = false;
    lesson(current())!.open = true;
  }
  if (location.hash === '#covers' && current() >= 0) topics[current()]!.scrollIntoView({ block: lesson(0) ? 'start' : 'center' });
  showLesson();
}
