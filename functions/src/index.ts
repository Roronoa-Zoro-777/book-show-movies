import * as functions from "firebase-functions";
import axios from "axios";

// TMDB API Proxy — keeps the API key server-side, safe from browser exposure
export const api = functions
  .runWith({ timeoutSeconds: 30, memory: "256MB" })
  .https.onRequest(async (req, res) => {
    // CORS headers for the hosting domain
    res.set("Access-Control-Allow-Origin", "*");
    res.set("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
      res.status(204).send("");
      return;
    }

    const TMDB_API_KEY = "06aeb2d0817a5e28417305a62bb4783c";
    const path = req.path; // e.g. /movies/trending/movie/week

    // Route: /api/movies/* → TMDB
    if (path.startsWith("/movies/")) {
      const tmdbPath = path.replace(/^\/movies\//, "");
      try {
        const response = await axios.get(
          `https://api.themoviedb.org/3/${tmdbPath}`,
          {
            params: {
              api_key: TMDB_API_KEY,
              ...req.query,
            },
            headers: { Accept: "application/json" },
            timeout: 8000,
          }
        );
        res.json(response.data);
      } catch (error: any) {
        const status = error.response?.status || 500;
        const message =
          error.response?.data?.status_message || error.message;
        console.error(`TMDB Proxy Error [${status}]:`, message);
        res.status(status).json({ error: message });
      }
      return;
    }

    res.status(404).json({ error: "Not found" });
  });
