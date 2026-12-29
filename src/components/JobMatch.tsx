// Compare a masked résumé with what a job usually asks for, or with one ad, and
// get the missing stops in order. Everything runs here in the browser: no text
// is sent, saved or put in the address bar.
import { useEffect, useMemo, useRef, useState } from 'react';
import usual from 'virtual:terminus-usual-jobs';
import data from 'virtual:terminus-planner';
import names from 'virtual:terminus-skill-names';
import { withBase } from '../lib/base';
import { duration, hourRange } from '../lib/coaches';
import { indexConcepts, withPrerequisites } from '../lib/graph';
import { maskDetails } from '../lib/mask';
import { buildMatcher, closestRoutes, proof, readAd, readResume, type Has, type Need } from '../lib/match';
import { EXAMPLE_AD, EXAMPLE_RESUME } from '../lib/matchExample';
import { makeRows, routeFor, usualNeeds, type Known, type Row } from '../lib/matchPlan';
import { cleanProgress, ME_KEY, readProgress } from '../lib/progress';

interface Props {
  backgroundGroups: Array<{ id: string; title: string }>;
  tools: string[];
}
interface Result { job?: (typeof usual)[number]; shared: boolean; ad: string; needs: Need[]; have: Has[]; before: Set<string>; saved: number }

const index = indexConcepts(data.concepts);
const routes = Object.entries(data.roles).filter(([, r]) => r.base).map(([id, r]) => ({ id, title: r.title, hire: r.hire }));
const learnable = data.concepts.filter((c) => c.kind !== 'project').map((c) => ({ id: c.id, title: c.title }))
  .sort((a, b) => a.title.localeCompare(b.title));
const jobs = [...usual].sort((a, b) => a.title.localeCompare(b.title));
const findJob = (x: string) => jobs.find((j) => j.title.toLowerCase() === x.trim().toLowerCase());
const isProject = (id: string) => index.get(id)?.kind === 'project';
const EXAMPLE_JOB = 'python-developer';
const titleOf = (id: string) => index.get(id)?.title ?? id;
const PACE = 10;
const s = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const plain = (x: string) => x.toLowerCase().replace(/[^a-z0-9+#]/g, '').replace(/s$/, '');
/** No need to say "Docker, for Docker". */
const sameWords = (title: string, words: string) => plain(title).includes(plain(words));
const clip = (x: string) => (x.length > 170 ? `${x.slice(0, 167).trimEnd()}…` : x);

export default function JobMatch({ backgroundGroups, tools }: Props) {
  const isTool = useMemo(() => new Set(tools), [tools]);
  const href = (id: string) => withBase(`/${isTool.has(id) ? 'tools' : 'concepts'}/${id}`);
  const [resume, setResume] = useState('');
  const [ad, setAd] = useState('');
  const [mode, setMode] = useState<'role' | 'ad'>('role');
  const [job, setJob] = useState('');
  const [share, setShare] = useState<'' | 'yes' | 'no'>('');
  const [hidden, setHidden] = useState(0);
  const pasted = useRef(false);
  const [background, setBackground] = useState('');
  const [problem, setProblem] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [nice, setNice] = useState(false);
  const [extra, setExtra] = useState('');
  const [saved, setSaved] = useState('');
  const [ready, setReady] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const b = readProgress().background;
    if (b && data.backgrounds.some((x) => x.id === b)) setBackground(b);
    const wanted = usual.find((x) => x.id === new URLSearchParams(location.search).get('role'));
    if (wanted) setJob(wanted.title);
    setReady(true);
  }, []);
  useEffect(() => { if (result) heading.current?.focus(); }, [result]);

  const fail = (message: string, field: string) => {
    setProblem(message);
    form.current?.querySelector<HTMLElement>(field)?.focus();
  };

  const run = (x: { mode: 'role' | 'ad'; job: string; ad: string; share: string; resume: string; background: string }) => {
    setSaved('');
    const target = x.mode === 'role' ? findJob(x.job) : undefined;
    if (x.mode === 'role' && !target) return fail(x.job.trim() ? 'Pick a job title from the list, or paste an ad instead.' : 'Choose the job you want first.', '#match-job');
    if (x.mode === 'ad' && !x.ad.trim()) return fail('Paste the job ad first.', '#match-ad');
    if (!x.share) return fail('Say whether you want to paste a résumé. Either answer works.', '[name=share]');
    if (x.share === 'yes' && !x.resume.trim()) return fail('Paste your résumé, or choose to tick your skills instead.', '#match-resume');
    const matcher = buildMatcher(names);
    const needs = target ? usualNeeds(index, data.roles[target.id]!.hire, target.first, names.broad) : readAd(matcher, x.ad);
    if (!needs.length) {
      setResult(null);
      return fail("We couldn't find any skills we recognise in that ad. Check that you pasted the whole description.", '#match-ad');
    }
    setProblem('');
    // Typed details get hidden too, not only pasted ones.
    const masked = maskDetails(x.share === 'yes' ? x.resume : '');
    if (masked.hidden) { setResume(masked.text); setHidden((n) => n + masked.hidden); }
    const have = readResume(matcher, masked.text);
    const me = readProgress();
    const mine = [...me.known, ...me.done].filter((id) => index.has(id));
    const degree = data.backgrounds.find((b) => b.id === x.background)?.knows ?? [];
    const before = withPrerequisites(index, [...mine, ...degree]);
    setRows(makeRows(index, needs, { before, have, rules: names }));
    setNice(false);
    setResult({ job: target, shared: x.share === 'yes', ad: x.ad, needs, have, before, saved: mine.length });
  };

  const tryExample = () => {
    const x = { mode, job: usual.find((j) => j.id === EXAMPLE_JOB)!.title, ad: EXAMPLE_AD, share: 'yes' as const, resume: maskDetails(EXAMPLE_RESUME).text, background: 'cs-grad' };
    setJob(x.job); setAd(x.ad); setShare('yes'); setResume(x.resume); setHidden(maskDetails(EXAMPLE_RESUME).hidden); setBackground(x.background);
    run(x);
  };

  const known: Known | null = result && { before: result.before, have: result.have, rules: names };
  const plan = useMemo(() => (known ? routeFor(index, rows, known, nice) : null), [rows, result, nice]);
  const nearest = useMemo(() => (result && !result.job ? closestRoutes(result.ad, result.needs, routes) : []), [result]);
  const uncovered = result ? [...new Set(result.needs.flatMap((n) => (n.options.some((o) => o.id) ? [] : n.options.map((o) => o.text))))] : [];
  const must = rows.filter((r) => r.need.must);
  const wanted = rows.filter((r) => !r.need.must);
  const skills = must.filter((r) => !isProject(r.pick));
  const got = skills.filter((r) => r.known).length;
  const read = result ? [...new Set(result.have.filter((h) => !h.near).map((h) => h.id))] : [];
  const change = (key: string, to: Partial<Row>) => { setSaved(''); setRows((all) => all.map((r) => (r.key === key ? { ...r, ...to } : r))); };

  const addSkill = () => {
    const found = learnable.find((x) => x.title.toLowerCase() === extra.trim().toLowerCase());
    if (!found) return;
    if (!rows.some((r) => r.pick === found.id)) {
      const need: Need = { options: [{ id: found.id, text: found.title, near: false }], must: true, line: '' };
      setRows((all) => [...all, { key: `added|${found.id}`, need, known: false, auto: false, pick: found.id }]);
    }
    setExtra('');
  };

  const keep = () => {
    if (!result) return;
    const me = readProgress();
    const skills = [...result.have.filter((h) => !h.near).map((h) => h.id), ...rows.filter((r) => r.known).map((r) => r.pick)];
    const no = new Set(rows.filter((r) => !r.known).map((r) => r.pick));
    const fresh = [...new Set(skills)].filter((id) => index.has(id) && !no.has(id) && !me.known.includes(id) && !me.done.includes(id));
    try {
      localStorage.setItem(ME_KEY, JSON.stringify(cleanProgress({ ...me, background: background || me.background, known: [...me.known, ...fresh] })));
      setSaved(fresh.length ? `Saved ${s(fresh.length, 'skill')} in this browser. Every route now leaves them out.` : 'These were already saved in this browser.');
    } catch {
      setSaved("This browser blocked saving, so nothing was kept.");
    }
  };

  const rowView = (r: Row) => {
    const stops = r.need.options.filter((o) => o.id && index.has(o.id));
    const picked = stops.find((o) => o.id === r.pick);
    const mine = picked && proof(result!.have, picked);
    const project = isProject(r.pick);
    const others = r.need.options.filter((o) => !o.id).map((o) => o.text);
    return (
      <li key={r.key} className={r.known ? 'need is-known' : 'need'}>
        <label className="need-tick">
          <input type="checkbox" checked={r.known} onChange={(e) => change(r.key, { known: e.target.checked })} aria-label={`${project ? 'I have done' : 'I know'} ${titleOf(r.pick)}`} />
          <span>{project ? 'I’ve done this' : 'I know this'}</span>
        </label>
        <div className="need-body">
          <p className="need-title">
            <a href={href(r.pick)}>{titleOf(r.pick)}</a>
            {picked && !sameWords(titleOf(r.pick), picked.text) && (
              <span className="quiet small"> {picked.near ? 'is the closest stop to' : 'for'} &ldquo;{picked.text}&rdquo;</span>
            )}
          </p>
          {stops.length > 1 && (
            <div className="need-or">
              <span className="small">Any one is enough:</span>
              {stops.map((o) => (
                <button key={o.id} type="button" className="or" aria-pressed={o.id === r.pick} onClick={() => change(r.key, { pick: o.id! })}>
                  {titleOf(o.id!)}
                </button>
              ))}
              {others.length > 0 && <span className="quiet small">or {list(others)}</span>}
            </div>
          )}
          {r.need.line && <p className="need-line"><b>Ad</b> {clip(r.need.line)}</p>}
          {mine && r.known && <p className="need-line"><b>R&eacute;sum&eacute;</b> {clip(mine.line)}</p>}
          {!mine && r.auto && r.known && (
            <p className="need-line quiet">{result!.before.has(r.pick) ? 'Covered by your degree or saved progress.' : 'Your résumé names something that builds on this.'}</p>
          )}
          {project && <p className="need-line quiet">A project to show for it. We can&rsquo;t tell from a r&eacute;sum&eacute; whether yours is close, so tick this if it is.</p>}
        </div>
        <button type="button" className="text-button" onClick={() => setRows((all) => all.filter((x) => x.key !== r.key))} aria-label={`Remove ${titleOf(r.pick)}`}>Remove</button>
      </li>
    );
  };

  const goals = new Set(rows.filter((r) => !r.known && (r.need.must || nice)).map((r) => r.pick));
  const range = plan ? hourRange(plan.totalHours) : [0, 0];

  return (
    <div className="match">
      <form
        ref={form}
        className="match-form"
        onSubmit={(e) => { e.preventDefault(); run({ mode, job, ad, share, resume, background }); }}
        autoComplete="off"
      >
        <fieldset className="k-box">
          <legend className="k-box-t">1. The job you want</legend>
          <div className="match-choice">
            <label><input type="radio" name="mode" checked={mode === 'role'} onChange={() => setMode('role')} /> What a job usually asks for</label>
            <label><input type="radio" name="mode" checked={mode === 'ad'} onChange={() => setMode('ad')} /> One ad I&rsquo;m applying to</label>
          </div>
          {mode === 'role' ? (
            <>
              <label className="field" htmlFor="match-job">Job title</label>
              <input id="match-job" list="match-jobs" value={job} onChange={(e) => setJob(e.target.value)} placeholder="Type to search, like Data analyst" />
              <datalist id="match-jobs">{jobs.map((j) => <option key={j.id} value={j.title} />)}</datalist>
              {findJob(job) && <p className="small quiet">{findJob(job)!.basis}</p>}
            </>
          ) : (
            <>
              <label className="field" htmlFor="match-ad">The job ad</label>
              <p className="quiet small" id="match-ad-hint">Paste the whole description, headings included. They tell us what&rsquo;s required and what&rsquo;s only nice to have.</p>
              <textarea id="match-ad" rows={9} value={ad} onChange={(e) => setAd(e.target.value)} aria-describedby="match-ad-hint" spellCheck={false} />
            </>
          )}
        </fieldset>

        <fieldset className="k-box">
          <legend className="k-box-t">2. What you know already</legend>
          <p className="field">Are you comfortable pasting your r&eacute;sum&eacute;, with personal details removed?</p>
          <div className="match-choice">
            <label><input type="radio" name="share" checked={share === 'yes'} onChange={() => setShare('yes')} /> Yes, read my skills from it</label>
            <label><input type="radio" name="share" checked={share === 'no'} onChange={() => setShare('no')} /> No, I&rsquo;ll tick what I know</label>
          </div>
          {share === 'yes' && (
            <>
              <label className="field" htmlFor="match-resume">Your r&eacute;sum&eacute;, without your name</label>
              <p className="quiet small" id="match-resume-hint">
                Leave out your name, photo and address. We hide emails, phone numbers, links and lines like &ldquo;Address:&rdquo; when you paste, but we can&rsquo;t recognise a name.
              </p>
              <textarea
                id="match-resume" rows={9} value={resume} aria-describedby="match-resume-hint" spellCheck={false}
                onPaste={() => { pasted.current = true; }}
                onChange={(e) => {
                  if (!pasted.current) return setResume(e.target.value);
                  pasted.current = false;
                  const m = maskDetails(e.target.value);
                  setResume(m.text);
                  setHidden((n) => (e.target.value.trim() ? n : 0) + m.hidden);
                }}
              />
              <p className="small match-hidden" role="status">{hidden > 0 ? `Hid ${s(hidden, 'personal detail')}. Check for anything we missed.` : ''}</p>
              <p className="match-private"><b>It stays on this page.</b> It&rsquo;s read in your browser, and never uploaded or saved. Reloading clears it.</p>
            </>
          )}
          <label className="field" htmlFor="match-degree">Your degree, if you like</label>
          <select id="match-degree" value={background} onChange={(e) => setBackground(e.target.value)}>
            <option value="">Select</option>
            {backgroundGroups.map((g) => (
              <optgroup key={g.id} label={g.title}>
                {data.backgrounds.filter((b) => b.group === g.id).map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
              </optgroup>
            ))}
          </select>
        </fieldset>

        <div className="match-go">
          <button type="submit" className="btn" disabled={!ready}>Show what&rsquo;s missing</button>
          <button type="button" className="text-button" disabled={!ready} onClick={tryExample}>Try an example</button>
        </div>
        <p className="match-problem" role="alert">{problem}</p>
      </form>

      {result && plan && (
        <>
          <section className="match-result" aria-labelledby="match-found">
            <h2 id="match-found" ref={heading} tabIndex={-1}>
              {result.job
                ? result.shared || got > 0
                  ? `You have ${got} of the ${s(skills.length, 'skill')} this job usually needs.`
                  : `This job usually needs ${s(skills.length, 'skill')}. Tick the ones you know.`
                : `You have ${got} of the ${s(skills.length, 'required skill')} we found in this ad.`}
            </h2>
            <p className="lede2">
              {result.job && <><b>{result.job.title}.</b> {result.job.basis}{result.job.note ? ` ${result.job.note}` : ''} </>}
              {result.shared && 'We match words, so check the list. A résumé can leave out things you know, or name things you’ve only touched.'}
              {result.saved > 0 && ` ${s(result.saved, 'stop')} you've marked on this device also ${result.saved === 1 ? 'counts' : 'count'}.`}
            </p>
            {read.length > 0 && (
              <details className="match-read">
                <summary>{s(read.length, 'skill')} we read in your r&eacute;sum&eacute;</summary>
                <p>{list(read.map(titleOf))}.</p>
              </details>
            )}
            <h3>{result.job ? 'To get hired' : 'Required'}</h3>
            {must.length ? <ul className="needs">{must.map(rowView)}</ul> : <p className="quiet">Nothing here is marked as required.</p>}
            {wanted.length > 0 && (
              <>
                <h3>{result.job ? 'First year on the job' : 'Nice to have'}</h3>
                <label className="nice-toggle"><input type="checkbox" checked={nice} onChange={(e) => setNice(e.target.checked)} /> Put the missing ones on my route too</label>
                <ul className="needs">{wanted.map(rowView)}</ul>
              </>
            )}
            <div className="match-add">
              <label htmlFor="match-extra">Did we miss a skill?</label>
              <input id="match-extra" list="match-stops" value={extra} onChange={(e) => setExtra(e.target.value)} placeholder="Type a topic or tool"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} />
              <datalist id="match-stops">{learnable.map((x) => <option key={x.id} value={x.title} />)}</datalist>
              <button type="button" className="btn btn-small" onClick={addSkill}>Add it</button>
            </div>
            {uncovered.length > 0 && (
              <p className="match-uncovered"><b>Not on Terminus yet:</b> {list(uncovered)}. The ad asks for {uncovered.length === 1 ? 'it' : 'them'}, so you&rsquo;ll need another source.</p>
            )}
          </section>

          <section className="match-route" aria-labelledby="match-route-title">
            <h2 id="match-route-title">{plan.steps.length ? 'Your route to this job' : 'Nothing left to learn on this list'}</h2>
            <p className="lede2" aria-live="polite">
              {plan.steps.length
                ? `${s(plan.steps.length, 'stop')}, roughly ${range[0]} to ${range[1]} hours. At ${PACE} hours a week, that's ${duration(plan.totalHours, PACE)}.`
                : 'You have every skill we matched. Practise explaining them before the interview.'}
            </p>
            {plan.steps.length > 0 && (
              <ol className="route-list">
                {plan.steps.map((x) => {
                  const forWhat = x.neededFor.filter((id) => id !== x.id).map(titleOf);
                  return (
                    <li key={x.id} data-area={x.area}>
                      <a href={href(x.id)}>{x.title}</a>
                      <span className="quiet small">{x.hours} h</span>
                      <span className="why small">{goals.has(x.id) ? (result.job ? (isProject(x.id) ? 'Something to show for it.' : 'The job usually needs it.') : 'The ad asks for it.') : `First, because ${list(forWhat.slice(0, 3))} ${forWhat.length === 1 ? 'needs' : 'need'} it.`}</span>
                    </li>
                  );
                })}
              </ol>
            )}
            <div className="match-keep">
              <button type="button" className="btn btn-small" onClick={keep}>Remember my skills</button>
              <span className="small quiet">Saves the skill names in this browser, so other routes skip them. Your r&eacute;sum&eacute; isn&rsquo;t saved.</span>
            </div>
            <p className="match-saved" role="status">{saved}</p>
            {result.job && <p className="match-full"><a href={withBase(`/roles/${result.job.id}`)}>See the full {result.job.title} route</a>, with interviews, projects and real openings.</p>}
            {nearest.length > 0 && (
              <div className="match-near">
                <h3>Routes most like this ad</h3>
                <ul>{nearest.map((r) => <li key={r.id}><a href={withBase(`/roles/${r.id}`)}>{r.title}</a> <span className="quiet small">{s(r.shared, 'skill')} in common</span></li>)}</ul>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
