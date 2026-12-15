// Backward-compatible aggregate for existing clients. New panels fetch a single stop.
import { content } from '../lib/site';
import { stopDetails } from '../lib/stops';

export function GET() {
  const details = stopDetails(content());
  return new Response(JSON.stringify(Object.fromEntries(details.map((d) => [d.id, d]))), {
    headers: { 'Content-Type': 'application/json' },
  });
}
