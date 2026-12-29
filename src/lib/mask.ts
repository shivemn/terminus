/**
 * Hides the personal details in a résumé that follow a pattern. Names and
 * addresses without a label don't, so the page asks people to remove those.
 */
const LABELS = "(?:full |father'?s |mother'?s |parents?'? |spouse'?s |guardian'?s )?name|(?:date of birth|birth ?date|d\\.?o\\.?b\\.?)|(?:permanent |current |present |home |postal |residential )?address|gender|sex|marital status|religion|caste|nationality|passport(?: (?:no|number))?\\.?|aadhaa?r(?: (?:no|number))?\\.?|pan(?: (?:no|number|card))?\\.?|(?:mobile|phone|contact|whatsapp)(?: (?:no|number))?\\.?";
const RULES: Array<[RegExp, (m: string, ...g: string[]) => string]> = [
  // "Address: 12 Some Road" at the start of a line, up to the next column.
  [new RegExp(`^([ \\t•*-]*(?:${LABELS})[ \\t]*[:–-][ \\t]*)([^|\\n]*[^|\\s])`, 'gim'), (_m, label) => `${label}[hidden]`],
  [/[\w.+-]+[ \t]?@[ \t]?[\w-]+(?:\.[\w-]+)+/g, () => '[hidden]'],
  [/(?:https?:\/\/|www\.)[^\s|,;)]+/gi, () => '[hidden]'],
  [/\b(?:linkedin|github|gitlab|leetcode|hackerrank|codechef|codeforces|kaggle|behance|medium|twitter|instagram)\.(?:com|org|net)\/[^\s|,;)]+/gi, () => '[hidden]'],
  [/\b[A-Z]{5}\d{4}[A-Z]\b/g, () => '[hidden]'],
  [/\(?\+?\(?\d[\d \t().-]{8,}\d/g, (m) => {
    const digits = m.replace(/\D/g, '').length;
    const dates = /(?:^|\D)(?:19|20)\d\d(?!\d)/.test(m) && !m.includes('+');
    return digits >= 10 && digits <= 15 && !dates ? '[hidden]' : m;
  }],
];

export function maskDetails(text: string): { text: string; hidden: number } {
  let hidden = 0;
  let out = text;
  for (const [rule, to] of RULES) {
    out = out.replace(rule, (m: string, ...g: string[]) => {
      // Already hidden, so running it twice changes nothing.
      if (/\[hidden\]$/.test(m)) return m;
      const next = to(m, ...g);
      if (next !== m) hidden += 1;
      return next;
    });
  }
  return { text: out, hidden };
}
