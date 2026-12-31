const test = require("node:test");
const assert = require("node:assert/strict");
const createRateLimiter = require("../middleware/rate-limit");

function invoke(limiter, ip) {
  let error;
  let continued = false;
  const headers = {};
  limiter(
    { ip },
    { set: (name, value) => { headers[name] = value; } },
    (nextError) => {
      error = nextError;
      continued = !nextError;
    }
  );
  return { error, continued, headers };
}

test("rate limiter caps each client IP and returns retry metadata", () => {
  const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 1 });

  assert.equal(invoke(limiter, "192.0.2.1").continued, true);
  const limited = invoke(limiter, "192.0.2.1");
  assert.equal(limited.error.statusCode, 429);
  assert.ok(limited.error.retryAfterSeconds > 0);
  assert.equal(invoke(limiter, "192.0.2.2").continued, true);
});

test("rate limiter resets after its window expires", () => {
  const originalNow = Date.now;
  let now = 1_000;
  Date.now = () => now;
  try {
    const limiter = createRateLimiter({ windowMs: 100, maxRequests: 1 });
    assert.equal(invoke(limiter, "192.0.2.1").continued, true);
    assert.equal(invoke(limiter, "192.0.2.1").error.statusCode, 429);
    now += 101;
    assert.equal(invoke(limiter, "192.0.2.1").continued, true);
  } finally {
    Date.now = originalNow;
  }
});
