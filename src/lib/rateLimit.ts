const requests = new Map<string, { count: number; reset: number }>();

interface RateLimitOptions {
  windowMs?: number;
  max?: number;
}

export function checkRateLimit(identifier: string, options: RateLimitOptions = {}) {
  const windowMs = options.windowMs ?? 60_000;
  const max = options.max ?? 5;
  const now = Date.now();
  const entry = requests.get(identifier);

  if (!entry || entry.reset < now) {
    requests.set(identifier, { count: 1, reset: now + windowMs });
    return { allowed: true, remaining: max - 1, reset: now + windowMs };
  }

  if (entry.count >= max) {
    return { allowed: false, remaining: 0, reset: entry.reset };
  }

  entry.count += 1;
  requests.set(identifier, entry);
  return { allowed: true, remaining: max - entry.count, reset: entry.reset };
}
