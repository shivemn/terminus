import { content } from '../../lib/site';
import { stopDetails, type StopDetail } from '../../lib/stops';

export function getStaticPaths() {
  return stopDetails(content()).map(stop => ({ params: { id: stop.id }, props: { stop } }));
}

export function GET({ props }: { props: { stop: StopDetail } }) {
  return Response.json(props.stop);
}
