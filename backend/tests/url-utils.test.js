const test = require("node:test");
const assert = require("node:assert/strict");
const {
  normalizeOriginalUrl,
  createUniqueShortUrl,
} = require("../utils/url-utils");

test("normalizeOriginalUrl trims and normalizes HTTP URLs", () => {
  assert.equal(
    normalizeOriginalUrl("  HTTPS://Example.COM:443/path  "),
    "https://example.com/path"
  );
});

test("normalizeOriginalUrl rejects non-string, empty, malformed, and non-HTTP URLs", () => {
  for (const value of ["not a URL", "ftp://example.com"]) {
    assert.throws(() => normalizeOriginalUrl(value), {
      message: "Please enter a valid HTTP or HTTPS URL",
    });
  }
  for (const value of [null, 42, "", "  "]) {
    assert.throws(() => normalizeOriginalUrl(value), {
      message: "Please provide a URL",
    });
  }
});

test("createUniqueShortUrl retries duplicate short-code collisions", async () => {
  const codes = ["collision", "available"];
  let attempts = 0;
  const created = await createUniqueShortUrl("https://example.com/", {
    createUrl: async (record) => {
      attempts += 1;
      if (record.shortCode === "collision") {
        const error = new Error("Duplicate short code");
        error.code = 11000;
        error.keyPattern = { shortCode: 1 };
        throw error;
      }
      return record;
    },
    generateShortCode: () => codes.shift(),
  });

  assert.equal(attempts, 2);
  assert.equal(created.shortCode, "available");
});

test("createUniqueShortUrl propagates non-collision errors without retrying", async () => {
  let attempts = 0;
  await assert.rejects(
    createUniqueShortUrl("https://example.com/", {
      createUrl: async () => {
        attempts += 1;
        throw new Error("Database unavailable");
      },
      generateShortCode: () => "unused",
    }),
    { message: "Database unavailable" }
  );
  assert.equal(attempts, 1);
});

test("createUniqueShortUrl stops after the bounded collision retries", async () => {
  let attempts = 0;
  await assert.rejects(
    createUniqueShortUrl("https://example.com/", {
      createUrl: async () => {
        attempts += 1;
        const error = new Error("Duplicate short code");
        error.code = 11000;
        error.keyPattern = { shortCode: 1 };
        throw error;
      },
      generateShortCode: () => `collision-${attempts}`,
      maxAttempts: 3,
    }),
    { message: "Duplicate short code" }
  );
  assert.equal(attempts, 3);
});
