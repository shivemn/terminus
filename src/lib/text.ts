/** A role title mid-sentence: "Data analyst" becomes "data analyst", but "AI engineer" and "iOS developer" stay. */
export function midSentence(title: string): string {
  return /^.[A-Z]/.test(title) ? title : title.charAt(0).toLowerCase() + title.slice(1);
}

/** Text at the start of a sentence: "about 5 months" becomes "About 5 months". */
export const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
