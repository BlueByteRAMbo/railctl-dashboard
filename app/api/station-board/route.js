import { NextResponse } from 'next/server';
import { liveAtStation } from 'railkit';
import { callRail, fail, upstreamError } from '../../../lib/rail';
import { allow } from '../../../lib/limit';
import { isStationCode } from '../../../lib/validate';

export async function GET(request) {
  const code = new URL(request.url).searchParams.get('code')?.trim().toUpperCase();
  if (!isStationCode(code)) return fail('Enter a station code');
  if (!allow(request)) return fail('Too many requests. Wait a minute.', 429);
  try {
    const data = await callRail(`board:${code}`, 120, () => liveAtStation(code, 2));
    return NextResponse.json({ data });
  } catch (err) {
    return upstreamError(err);
  }
}
