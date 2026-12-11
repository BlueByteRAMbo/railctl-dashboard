import { searchTrainBetweenStations } from 'railkit';
import { callRail, fail, ok, upstreamError } from '../../../lib/rail';
import { allow } from '../../../lib/limit';
import { isStationCode, toDmy } from '../../../lib/validate';
import { toTrain } from '../../../lib/format';

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const from = params.get('from')?.trim().toUpperCase();
  const to = params.get('to')?.trim().toUpperCase();
  const date = toDmy(params.get('date'));
  if (!isStationCode(from) || !isStationCode(to)) return fail('Choose valid From and To stations');
  if (from === to) return fail('From and To must be different');
  if (!date) return fail('Choose a journey date');
  if (!allow(request, 'trains-between')) return fail('Too many requests. Wait a minute.', 429);
  try {
    const data = await callRail(`between:${from}:${to}:${date}`, 3600, () =>
      searchTrainBetweenStations(from, to, date));
    return ok((Array.isArray(data) ? data : []).map(toTrain), 3600);
  } catch (err) {
    return upstreamError(err);
  }
}
