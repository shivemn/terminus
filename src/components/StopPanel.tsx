// The panel that slides in when you open a stop: what it is, why it's on your
// route, and the three things to learn it from (a book, a video course, and
// practice). Fetch details only when a stop is opened.
import { useLayoutEffect, useEffect, useRef, useState, type ReactElement } from 'react';
import type { Source, StopDetail } from '../lib/stops';
import { dataUrl, withBase } from '../lib/base';

type Medium = 'read' | 'watch' | 'practice';

const cache = new Map<string, Promise<StopDetail>>();
function loadStop(id: string) {
  const cached = cache.get(id);
  if (cached) return cached;
  const request = fetch(dataUrl(`/stops/${id}.json`)).then(async response => {
    if (!response.ok) throw new Error(String(response.status));
    const detail: StopDetail = await response.json();
    if (detail.id !== id) throw new Error('Unexpected stop');
    return detail;
  }).catch(error => {
    cache.delete(id);
    throw error;
  });
  cache.set(id, request);
  return request;
}

const ICONS: Record<Medium, ReactElement> = {
  read: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5C6 4 9 4 12 6c3-2 6-2 9-.5V19c-3-1.5-6-1.5-9 .5-3-2-6-2-9-.5z" /><path d="M12 6v13.5" /></svg>
  ),
  watch: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1.5" /><path d="M10 9.2v5.6l4.6-2.8z" className="fill" /></svg>
  ),
  practice: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-4.6L15.6 5a1.9 1.9 0 0 1 2.7 0l.7.7a1.9 1.9 0 0 1 0 2.7L8.6 18.8z" /><path d="M13.5 7l3.5 3.5" /></svg>
  ),
};

const LABEL: Record<Medium, string> = { read: 'Read', watch: 'Watch', practice: 'Practise' };
const MISSING: Record<Medium, string> = {
  read: 'No book or written guide picked yet.',
  watch: 'No video course picked yet.',
  practice: 'No practice set picked yet.',
};

interface Props {
  id: string;
  roleTitle: string;
  why: string;
  done: boolean;
  isTarget: boolean;
  areaTitle: (id: string) => string;
  titleOf: (id: string) => string;
  onClose: () => void;
  onOpen: (id: string) => void;
  onToggleDone: () => void;
  onSkip: () => void;
  /** The stops before and after this one on the route, when it's on the route. */
  onPrev?: () => void;
  onNext?: () => void;
  /** "3 of 12": where this stop is on the route. */
  position?: string;
}

function Pick({ medium, source, stopTitle }: { medium: Medium; source?: Source; stopTitle: string }) {
  return (
    <div className={`pick${source ? '' : ' missing'}`}>
      <div className="pick-label">{ICONS[medium]}{LABEL[medium]}</div>
      {source ? (
        <div className="pick-body">
          <a className="pick-title" href={source.url} target="_blank" rel="noopener">{source.title}</a>
          <p className="faint">{source.author}</p>
          <p className="pick-use">{source.locator}</p>
          {source.why && <p className="quiet">{source.why}</p>}
          {(!source.free || !source.verified) && (
            <p className="flags">
              {!source.free && <span className="flag paid">Paid</span>}
              {!source.verified && <span className="flag" title="Nobody has opened it yet to confirm the chapter or lecture numbers.">Section not checked yet</span>}
            </p>
          )}
        </div>
      ) : (
        <div className="pick-body">
          <p className="quiet">{MISSING[medium]}</p>
          <a
            className="text-button"
            href={`https://github.com/shivemn/terminus/issues/new?title=${encodeURIComponent(`${LABEL[medium]} pick for ${stopTitle}`)}`}
            target="_blank"
            rel="noopener"
          >
            Suggest one
          </a>
        </div>
      )}
    </div>
  );
}

export default function StopPanel(props: Props) {
  const { id, onClose } = props;
  const [detail, setDetail] = useState<StopDetail>();
  const [failed, setFailed] = useState<string>();
  const [attempt, retry] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const stop = detail?.id === id ? detail : undefined;

  useEffect(() => {
    let active = true;
    setFailed(undefined);
    loadStop(id).then(result => { if (active) setDetail(result); }, () => { if (active) setFailed(id); });
    return () => { active = false; };
  }, [id, attempt]);

  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    bodyRef.current?.scrollTo({ top: 0 });
  }, [id]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (e.key === 'ArrowRight' && props.onNext && !(e.target as HTMLElement).closest('input, textarea, select')) props.onNext();
      else if (e.key === 'ArrowLeft' && props.onPrev && !(e.target as HTMLElement).closest('input, textarea, select')) props.onPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [id, onClose, props.onNext, props.onPrev]);

  return (
      <dialog className="panel" ref={dialog} aria-label={props.titleOf(id)} data-area={stop?.area}
        onCancel={e => { e.preventDefault(); onClose(); }}
        onClick={e => { if (e.target === e.currentTarget && e.clientX < e.currentTarget.getBoundingClientRect().left) onClose(); }}>
        <div className="panel-body" ref={bodyRef}>
        <button ref={closeRef} className="panel-close" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>

        {!stop ? (
          <div className="quiet panel-loading" role="status">
            {failed === id ? <>
              <p>Couldn’t load this stop.</p>
              <button className="text-button" onClick={() => retry(n => n + 1)}>Retry</button>{' '}
              <a href={withBase(`/concepts/${id}`)}>Full page</a>
            </> : 'Loading…'}
          </div>
        ) : (
          <div className="panel-content" key={id}>
            <p className="panel-chips">
              <span className="area-chip">{props.areaTitle(stop.area)}</span>
              {stop.kind !== 'concept' && <span className="kind">{stop.kind === 'tool' ? 'Tool' : 'Project'}</span>}
              {props.position && <span className="panel-pos faint num">Stop {props.position}</span>}
            </p>
            <h2 id="panel-title">{stop.title}</h2>
            <p className="panel-summary">{stop.summary}</p>
            <p className="quiet small">
              About {stop.hours} hours{stop.kind === 'project' ? ' to build' : ''}. {props.why}
            </p>

            {stop.covers && (
              <details className="panel-covers" open>
                <summary>What it covers ({stop.covers.length} topics)</summary>
                <ol className="covers">
                  {stop.covers.map((c, i) => (
                    <li key={i}><b>{c.topic}</b><span>{c.detail}</span></li>
                  ))}
                </ol>
              </details>
            )}

            {stop.brief && (
              <section className="brief panel-brief" aria-label="The brief">
                <div>
                  <h3>What to build</h3>
                  <p className="brief-build">{stop.brief.build}</p>
                </div>
                <div>
                  <h3>It has to show</h3>
                  <ul className="brief-shows">{stop.brief.shows.map((x, i) => <li key={i}>{x}</li>)}</ul>
                </div>
                {stop.brief.stretch.length > 0 && (
                  <div>
                    <h3>If you have time</h3>
                    <ul className="brief-stretch">{stop.brief.stretch.map((x, i) => <li key={i}>{x}</li>)}</ul>
                  </div>
                )}
                <div>
                  <h3>How to show it</h3>
                  <p>{stop.brief.present}</p>
                </div>
              </section>
            )}

            <section className="picks" aria-label={stop.brief ? 'Help while you build' : 'Where to learn it'}>
              {(['read', 'watch', 'practice'] as Medium[]).map((m) => (
                <Pick key={m} medium={m} source={stop.picks[m]} stopTitle={stop.title} />
              ))}
            </section>

            {stop.others.length > 0 && (
              <details className="others">
                <summary>{stop.others.length} more {stop.others.length === 1 ? 'option' : 'options'}</summary>
                <ul>
                  {stop.others.map((s, i) => (
                    <li key={i}>
                      <a href={s.url} target="_blank" rel="noopener">{s.title}</a>
                      <span className="faint"> ({LABEL[s.medium].toLowerCase()}{s.role === 'deep-dive' ? ', to go deeper' : ''}{s.free ? '' : ', paid'})</span>
                      <br />
                      <span className="quiet">{s.locator}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {(stop.requires.length > 0 || stop.unlocks.length > 0) && (
              <div className="links">
                {stop.requires.length > 0 && (
                  <p>
                    <span className="links-label">Needs</span>
                    {stop.requires.map((r) => (
                      <button key={r} className="link-chip" onClick={() => props.onOpen(r)}>{props.titleOf(r)}</button>
                    ))}
                  </p>
                )}
                {stop.unlocks.length > 0 && (
                  <p>
                    <span className="links-label">Opens up</span>
                    {stop.unlocks.map((r) => (
                      <button key={r} className="link-chip" onClick={() => props.onOpen(r)}>{props.titleOf(r)}</button>
                    ))}
                  </p>
                )}
              </div>
            )}

            <div className="panel-actions">
              {!props.isTarget && <button className="text-button" onClick={props.onSkip}>Skip it, I know this</button>}
              <a className="text-button" href={withBase(`/concepts/${stop.id}`)}>Full page</a>
            </div>
          </div>
        )}
        </div>
        {stop && (
          <div className="panel-foot">
            <button className="panel-step" onClick={props.onPrev} disabled={!props.onPrev} aria-label="Previous stop">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
              <span>Previous</span>
            </button>
            <button className={props.done ? 'btn panel-done is-done' : 'btn panel-done'} onClick={props.onToggleDone} aria-pressed={props.done}>
              {props.done ? 'Done. Mark as not done' : 'Mark as done'}
            </button>
            <button className="panel-step" onClick={props.onNext} disabled={!props.onNext} aria-label="Next stop">
              <span>Next</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        )}
      </dialog>
  );
}
