function createRateLimiter({ windowMs, maxAttempts }) {
  const attempts = new Map();
  const keyFor = (req) => req.socket?.remoteAddress || "unknown";
  function check(req, now = Date.now()) {
    const entry = attempts.get(keyFor(req));
    if (!entry || entry.resetAt <= now) return { allowed: true };
    return entry.count >= maxAttempts ? { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) } : { allowed: true };
  }
  function recordFailure(req, now = Date.now()) {
    const key = keyFor(req);
    const entry = attempts.get(key);
    if (!entry || entry.resetAt <= now) attempts.set(key, { count: 1, resetAt: now + windowMs });
    else entry.count += 1;
  }
  return { check, recordFailure, reset: (req) => attempts.delete(keyFor(req)) };
}

module.exports = { createRateLimiter };
