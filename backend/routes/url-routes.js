const express = require("express");
const router = express.Router();
const Url = require("../models/url");
const crypto = require("crypto");

// Create short URL
router.post("/shorten", async (req, res) => {
  try {
    const { originalUrl } = req.body;

    if (typeof originalUrl !== "string" || !originalUrl.trim()) {
      return res.status(400).json({
        message: "Please provide a URL",
      });
    }

    // Validate URL
    try {
      const parsedUrl = new URL(originalUrl);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Invalid protocol");
      }
    } catch (error) {
      return res.status(400).json({
        message: "Please enter a valid HTTP or HTTPS URL",
      });
    }

    const shortCode = crypto.randomBytes(4).toString("hex");

    const newUrl = await Url.create({
      originalUrl,
      shortCode,
    });

    res.status(201).json({
      message: "Short URL created successfully",
      data: newUrl,
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
    });
  }
});

// Redirect URL and track clicks
router.get("/:shortCode", async (req, res) => {
  try {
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

  } catch (error) {
    res.status(500).json({
      message: "Server error",
    });
  }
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
    res.status(500).json({
      message: "Failed to fetch analytics",
    });
  }
});

module.exports = router;