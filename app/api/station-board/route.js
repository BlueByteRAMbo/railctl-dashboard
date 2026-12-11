import { liveAtStation } from 'railkit';
import { callRail, fail, ok, upstreamError } from '../../../lib/rail';
import { allow } from '../../../lib/limit';
import { isStationCode } from '../../../lib/validate';
import { toBoard } from '../../../lib/format';

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const code = params.get('code')?.trim().toUpperCase();
  const hours = [2, 4, 8].includes(Number(params.get('hours'))) ? Number(params.get('hours')) : 2;
  if (!isStationCode(code)) return fail('Enter a station code');
  if (!allow(request, 'station-board')) return fail('Too many requests. Wait a minute.', 429);
  try {
    const data = await callRail(`board:${code}:${hours}`, 120, () => liveAtStation(code, hours));
    return ok(toBoard(data), 120);
  } catch (err) {
    return upstreamError(err);
  }
}
