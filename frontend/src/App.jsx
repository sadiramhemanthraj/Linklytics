import { useState, useEffect } from "react";
import "./App.css";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000/api/urls")
  .replace(/\/+$/, "");

async function requestAnalytics(signal) {
  const response = await fetch(API, { signal });
  if (!response.ok) {
    throw new Error("Failed to fetch analytics");
  }
  return response.json();
}

function App() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [analytics, setAnalytics] = useState({
    totalUrls: 0,
    totalClicks: 0,
    urls: [],
  });

  const [analyticsError, setAnalyticsError] = useState("");

  // Fetch analytics from backend
  const fetchAnalytics = async () => {
    try {
      setAnalytics(await requestAnalytics());
      setAnalyticsError("");
    } catch {
      setAnalyticsError("Unable to load analytics");
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    requestAnalytics(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setAnalytics(data);
          setAnalyticsError("");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setAnalyticsError("Unable to load analytics");
        }
      });

    return () => controller.abort();
  }, []);

  // Create short URL
  const handleShorten = async (event) => {
    event.preventDefault();
    setError("");
    setShortUrl("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/shorten`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ originalUrl }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setShortUrl(`${API}/${result.data.shortCode}`);
      setOriginalUrl("");
      await fetchAnalytics();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Copy short URL
  const copyLink = async (link) => {
    try {
      await navigator.clipboard.writeText(link);
      alert("Link copied successfully!");
    } catch {
      alert("Unable to copy the link.");
    }
  };

  return (
    <div className="container">
      <h1>Linklytics</h1>
      <p>Shorten. Share. Track.</p>

      <form onSubmit={handleShorten}>
        <input
          type="url"
          placeholder="Enter your long URL"
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Shortening..." : "Shorten URL"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {shortUrl && (
        <div className="result">
          <h3>Your Short URL</h3>

          <a href={shortUrl} target="_blank" rel="noreferrer">
            {shortUrl}
          </a>

          <button
            className="copy-btn"
            onClick={() => copyLink(shortUrl)}
          >
            Copy Link
          </button>
        </div>
      )}

      <div className="dashboard-heading">
        <h2>Analytics Dashboard</h2>

        <button onClick={fetchAnalytics}>
          Refresh
        </button>
      </div>

      {analyticsError && (
        <p className="error">{analyticsError}</p>
      )}

      <div className="stats">
        <div className="stat-card">
          <h3>Total Links</h3>
          <h2>{analytics.totalUrls}</h2>
        </div>

        <div className="stat-card">
          <h3>Total Clicks</h3>
          <h2>{analytics.totalClicks}</h2>
        </div>
      </div>

      <h2 className="history-title">URL History</h2>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Original URL</th>
              <th>Short Code</th>
              <th>Clicks</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {analytics.urls.map((url) => (
              <tr key={url._id}>
                <td>{url.originalUrl}</td>

                <td>
                  <a
                    href={`${API}/${url.shortCode}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {url.shortCode}
                  </a>
                </td>

                <td>{url.clicks}</td>

                <td>
                  <button
                    onClick={() =>
                      copyLink(`${API}/${url.shortCode}`)
                    }
                  >
                    Copy
                  </button>
                </td>
              </tr>
            ))}

            {analytics.urls.length === 0 && (
              <tr>
                <td colSpan="4">No links available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;