function normalizeOriginalUrl(value) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error("Please provide a URL");
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(value.trim());
  } catch {
    throw new Error("Please enter a valid HTTP or HTTPS URL");
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("Please enter a valid HTTP or HTTPS URL");
  }

  return parsedUrl.toString();
}

function isShortCodeCollision(error) {
  return (
    error?.code === 11000 &&
    (error.keyPattern?.shortCode === 1 ||
      Object.prototype.hasOwnProperty.call(error.keyValue || {}, "shortCode"))
  );
}

async function createUniqueShortUrl(
  originalUrl,
  { createUrl, generateShortCode, maxAttempts = 5 }
) {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      return await createUrl({
        originalUrl,
        shortCode: generateShortCode(),
      });
    } catch (error) {
      if (!isShortCodeCollision(error) || attempt === maxAttempts - 1) {
        throw error;
      }
    }
  }
}

module.exports = { normalizeOriginalUrl, createUniqueShortUrl };
