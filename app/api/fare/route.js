import { getAvailability } from 'railkit';
import { callRail, fail, ok, upstreamError } from '../../../lib/rail';
import { allow } from '../../../lib/limit';
import { isTrainNo, isStationCode, toDmy } from '../../../lib/validate';
import { toAvailability } from '../../../lib/format';

const CLASSES = ['2S', 'SL', '3A', '3E', '2A', '1A', 'CC', 'EC'];
const QUOTAS = ['GN', 'LD', 'SS', 'TQ'];

export async function GET(request) {
  const p = new URL(request.url).searchParams;
  const [trainNo, from, to, cls, quota] = ['trainNo', 'from', 'to', 'class', 'quota']
    .map((k) => (p.get(k) || '').trim().toUpperCase());
  const date = toDmy(p.get('date'));
  if (!isTrainNo(trainNo) || !isStationCode(from) || !isStationCode(to) || !date
      || !CLASSES.includes(cls) || !QUOTAS.includes(quota)) {
    return fail('Check train number, stations, date, class and quota');
  }
  if (!allow(request, 'fare')) return fail('Too many requests. Wait a minute.', 429);
  try {
    const key = `fare:${trainNo}:${from}:${to}:${date}:${cls}:${quota}`;
    const data = await callRail(key, 600, () => getAvailability(trainNo, from, to, date, cls, quota));
    return ok(toAvailability(data), 600);
  } catch (err) {
    return upstreamError(err);
  }
}
