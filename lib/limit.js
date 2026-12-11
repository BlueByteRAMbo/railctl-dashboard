const hits = new Map();

/** Simple per-visitor limit. In memory, so it resets per server instance. */
export function allow(request, max = 10, windowMs = 60000) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return false;
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, recent);
  return true;
}
