function createRateLimiter({ windowMs, maxRequests }) {
  const requestsByIp = new Map();
  let lastCleanup = 0;

  return (req, res, next) => {
    const now = Date.now();
    if (now - lastCleanup >= windowMs) {
      for (const [ip, entry] of requestsByIp) {
        if (entry.resetAt <= now) requestsByIp.delete(ip);
      }
      lastCleanup = now;
    }

    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    let entry = requestsByIp.get(ip);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      requestsByIp.set(ip, entry);
    }

    entry.count += 1;
    if (entry.count > maxRequests) {
      const error = new Error("Too many URL creation requests. Please try again later.");
      error.statusCode = 429;
      error.retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000);
      return next(error);
    }

    res.set("RateLimit-Limit", String(maxRequests));
    res.set("RateLimit-Remaining", String(maxRequests - entry.count));
    res.set("RateLimit-Reset", String(Math.ceil(entry.resetAt / 1000)));
    next();
  };
}

module.exports = createRateLimiter;
