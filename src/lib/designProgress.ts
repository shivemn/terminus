// Keep study activity separate from the planner. Browsers may block storage.
type Progress = { saved?: boolean; done?: boolean; flow?: string; step?: number };
const key = (id: string) => 'terminus.design.v1.' + id;
const memory = new Map<string, Progress>();

export function progress(id: string): Progress {
  if (memory.has(id)) return memory.get(id)!;
  try {
    const value = JSON.parse(localStorage.getItem(key(id)) || '{}');
    return value && typeof value === 'object' ? value : {};
  } catch { return {}; }
}

export function record(id: string, patch: Progress) {
  const value = { ...progress(id), ...patch };
  try {
    localStorage.setItem(key(id), JSON.stringify(value));
    memory.delete(id);
  } catch {
    memory.set(id, value);
    const warning = document.querySelector<HTMLElement>('[data-storage-warning]');
    if (warning) warning.hidden = false;
  }
}

export function bindProgress(root: HTMLElement) {
  const id = root.dataset.study!;
  const actions = root.querySelector<HTMLElement>('[data-actions]')!;
  const save = actions.querySelector('button[data-save]')!;
  const done = actions.querySelector('button[data-done]')!;
  function refresh() {
    const state = progress(id);
    save.setAttribute('aria-pressed', String(!!state.saved));
    save.textContent = state.saved ? 'Bookmarked' : 'Bookmark';
    done.setAttribute('aria-pressed', String(!!state.done));
    done.textContent = state.done ? 'Completed' : 'Mark complete';
  }
  save.addEventListener('click', () => { record(id, { saved: !progress(id).saved }); refresh(); });
  done.addEventListener('click', () => { record(id, { done: !progress(id).done }); refresh(); });
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', refresh);
  refresh();
  actions.hidden = false;
}
