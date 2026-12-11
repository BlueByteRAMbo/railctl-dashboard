import { NextResponse } from 'next/server';
import { getTrainInfo } from 'railkit';
import { callRail, fail, upstreamError } from '../../../lib/rail';
import { allow } from '../../../lib/limit';
import { isTrainNo } from '../../../lib/validate';
import { toSchedule } from '../../../lib/format';

export async function GET(request) {
  const trainNo = new URL(request.url).searchParams.get('trainNo')?.trim();
  if (!isTrainNo(trainNo)) return fail('Enter a 5-digit train number');
  if (!allow(request)) return fail('Too many requests. Wait a minute.', 429);
  try {
    const data = await callRail(`info:${trainNo}`, 86400, () => getTrainInfo(trainNo));
    const schedule = toSchedule(data);
    if (!schedule.stations.length) return fail('No route found for this train', 404);
    return NextResponse.json({ data: schedule });
  } catch (err) {
    return upstreamError(err);
  }
}
