import { NextResponse } from 'next/server';
import { checkPNRStatus } from 'railkit';
import { callRail, fail } from '../../../lib/rail';
import { allow } from '../../../lib/limit';
import { isPnr } from '../../../lib/validate';
import { toPnr } from '../../../lib/format';

// POST keeps the PNR out of URLs and access logs.
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const pnr = String(body?.pnr || '');
  if (!isPnr(pnr)) return fail('Enter a 10-digit PNR');
  if (!allow(request, 'pnr', 5)) return fail('Too many requests. Wait a minute.', 429);
  try {
    const data = await callRail(`pnr:${pnr}`, 0, () => checkPNRStatus(pnr));
    return NextResponse.json({ data: toPnr(data) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    // Deliberately not logging: upstream messages could contain the PNR.
    return fail('Could not fetch this PNR. Check the number or try later.', 502);
  }
}
