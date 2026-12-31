// Tiny search over the concept list. With a few hundred concepts a scored
// linear scan is instant, so there's no index library and nothing to load
// until someone actually types.

export interface SearchDoc {
  /** Left out of search.json for anything with its own href, which already says where to go. */
  id?: string;
  title: string;
  area?: string;
  summary?: string;
  /** Titles and authors of the resources that teach it, so "OSTEP" or "Strang" finds something. */
  sources: string;
  /** On the tools page, so results open the tool's own page. */
  tool?: boolean;
  /** Where the result goes, when it isn't a concept or tool page. */
  href?: string;
  /** Shown beside the title instead of the area, e.g. "Job". */
  label?: string;
}

export interface Hit {
  doc: SearchDoc;
  score: number;
}

export const normalise = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9+#]+/g, ' ').trim();

/**
 * The same sources and summary with nothing said twice, for a smaller index.
 * Search only asks whether a word is in there, so results don't change: repeats
 * add nothing, and a word that is part of the title or of a longer word already
 * matches. A summary word that is also in the sources counts there instead.
 * The summary is for searching only; results never show it.
 */
export function compact({ area, summary, ...doc }: SearchDoc): SearchDoc {
  const once = (text: string, seen: string[]) => {
    const words = [...new Set(normalise(text).split(' '))].filter((w) => w && !seen.some((s) => s.includes(w)));
    return words.filter((w) => !words.some((x) => x !== w && x.includes(w))).join(' ');
  };
  const title = normalise(doc.title);
  const sources = once(doc.sources, [title]);
  const rest = once(summary ?? '', [title, sources]);
  return { ...doc, sources, ...(rest ? { summary: rest } : {}), ...(area ? { area } : {}) };
}

const fields = new WeakMap<SearchDoc, { title: string; titleWords: string[]; sources: string; summary: string; known: string }>();

/** Every word in the query has to match somewhere. Title matches count most. */
export function search(docs: readonly SearchDoc[], query: string, limit = 8): Hit[] {
  const phrase = normalise(query);
  const words = phrase.split(' ').filter(Boolean);
  if (words.length === 0) return [];
  const hits: Hit[] = [];
  for (const doc of docs) {
    let row = fields.get(doc);
    if (!row) {
      const title = normalise(doc.title);
      row = { title, titleWords: title.split(' '), sources: normalise(doc.sources), summary: normalise(doc.summary ?? ''),
        // The name a paper is known by, from its link: "raft" in #paper-raft.
        known: normalise(doc.href?.split('#paper-')[1] ?? '') };
      fields.set(doc, row);
    }
    const { title, titleWords, sources, summary, known } = row;
    let score = title === phrase ? 20 : known === phrase ? 12 : 0;
    let all = true;
    for (const w of words) {
      if (titleWords.some((t) => t.startsWith(w))) score += 10;
      else if (title.includes(w)) score += 6;
      else if (sources.includes(w)) score += 3;
      else if (summary.includes(w)) score += 1;
      else {
        all = false;
        break;
      }
    }
    if (all) hits.push({ doc, score: score + (title.startsWith(words[0]!) ? 5 : 0) });
  }
  return hits.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title)).slice(0, limit);
}
