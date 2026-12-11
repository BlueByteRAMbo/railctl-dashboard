const hits = new Map();

/**
 * Simple per-visitor limit, counted separately for each kind of lookup.
 * In memory, so it resets per server instance.
 */
export function allow(request, bucket, max = 10, windowMs = 60000) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return false;
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
  return true;
}
