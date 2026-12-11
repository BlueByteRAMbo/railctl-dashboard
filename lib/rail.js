import 'server-only';
import { NextResponse } from 'next/server';
import { configure } from 'railkit';

let configured = false;
const cache = new Map();

export function fail(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/** Call a RailKit function. Successful answers are cached for ttlSeconds (0 = never). */
export async function callRail(key, ttlSeconds, fn) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.data;

  if (!process.env.RAILKIT_API_KEY) throw new Error('Server is missing RAILKIT_API_KEY');
  if (!configured) {
    configure(process.env.RAILKIT_API_KEY);
    configured = true;
  }

  const result = await fn();
  if (!result?.success) throw new Error(result?.error || 'Data unavailable right now');

  if (ttlSeconds > 0) {
    if (cache.size > 500) cache.clear();
    cache.set(key, { data: result.data, expires: Date.now() + ttlSeconds * 1000 });
  }
  return result.data;
}

/** Log the real error on the server, send a safe message to the browser. */
export function upstreamError(err) {
  console.error('[rail]', err.message);
  return fail('Could not fetch this data right now. Please check the input and try again later.', 502);
}
