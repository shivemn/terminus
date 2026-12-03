/**
 * Helpers for the Designs pages: level names.
 */
import type { Design } from './schema';

export const LEVELS: Array<{ id: Design['level']; title: string; note: string }> = [
  { id: 'starter', title: 'Starter', note: 'Small systems with one or two hard ideas. Good first designs.' },
  { id: 'core', title: 'Core', note: 'The designs most interviews come back to.' },
  { id: 'advanced', title: 'Advanced', note: 'Extreme scale, money or optimisation. Do these after the core ones.' },
];

/** A design's name for tiles and cards: "Design a URL shortener" becomes "URL shortener". */
export const shortTitle = (d: Pick<Design, 'title'>) => {
  const t = d.title.replace(/^Design (a |an |the )?/i, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Where the Designs page suggests starting, in order. */
export const START_WITH = ['url-shortener', 'rate-limiter', 'chat', 'news-feed', 'upi-payments'];
