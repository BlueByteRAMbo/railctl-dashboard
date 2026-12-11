import { trackTrain } from 'railkit';
import { callRail, fail, ok, upstreamError } from '../../../lib/rail';
import { allow } from '../../../lib/limit';
import { isTrainNo, toDmy } from '../../../lib/validate';
import { toLive } from '../../../lib/format';

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const trainNo = params.get('trainNo')?.trim();
  const date = toDmy(params.get('date'));
  if (!isTrainNo(trainNo)) return fail('Enter a 5-digit train number');
  if (!date) return fail('Choose the date the train started');
  if (!allow(request, 'live-status')) return fail('Too many requests. Wait a minute.', 429);
  try {
    const data = await callRail(`live:${trainNo}:${date}`, 120, () => trackTrain(trainNo, date));
    return ok(toLive(data), 120);
  } catch (err) {
    return upstreamError(err);
  }
}
