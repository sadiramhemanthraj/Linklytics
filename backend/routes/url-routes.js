const express = require("express");
const router = express.Router();
const Url = require("../models/url");
const crypto = require("crypto");
const createRateLimiter = require("../middleware/rate-limit");
const { normalizeOriginalUrl, createUniqueShortUrl } = require("../utils/url-utils");

const creationRateLimitWindowMs = Number(
  process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000
);
const creationRateLimitMax = Number(process.env.RATE_LIMIT_MAX || 10);
if (
  !Number.isSafeInteger(creationRateLimitWindowMs) ||
  creationRateLimitWindowMs < 1 ||
  !Number.isSafeInteger(creationRateLimitMax) ||
  creationRateLimitMax < 1
) {
  throw new Error("Rate limit configuration must use positive integers");
}

const limitUrlCreation = createRateLimiter({
  windowMs: creationRateLimitWindowMs,
  maxRequests: creationRateLimitMax,
});

// Create short URL
router.post("/shorten", limitUrlCreation, async (req, res) => {
  const { originalUrl } = req.body || {};

  let normalizedUrl;
  try {
    normalizedUrl = normalizeOriginalUrl(originalUrl);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }

  const newUrl = await createUniqueShortUrl(normalizedUrl, {
    createUrl: (record) => Url.create(record),
    generateShortCode: () => crypto.randomBytes(4).toString("hex"),
  });

  res.status(201).json({
    message: "Short URL created successfully",
    data: newUrl,
  });
});

// Redirect URL and track clicks
router.get("/:shortCode", async (req, res) => {
  const url = await Url.findOneAndUpdate(
    { shortCode: req.params.shortCode },
    { $inc: { clicks: 1 } },
    { new: true }
  );

  if (!url) {
    return res.status(404).json({
      message: "Short URL not found",
    });
  }

  res.redirect(url.originalUrl);
});

// Get all URLs and analytics
router.get("/", async (req, res) => {
  try {
    const urls = await Url.find().sort({ createdAt: -1 });

    res.status(200).json({
      totalUrls: urls.length,
      totalClicks: urls.reduce(
        (total, url) => total + url.clicks, 0
      ),
      urls: urls,
    });
  } catch (error) {
    error.publicMessage = "Failed to fetch analytics";
    throw error;
  }
});

module.exports = router;
