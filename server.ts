import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Gemini AI Proxy for Movies
  app.get("/api/gemini/movies", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not configured" });
      }

      console.log("Generating movies via Gemini...");
      const ai = new GoogleGenAI({ apiKey });
      
      const prompt = `Generate a JSON array of 10 fictional but highly realistic and exciting movies currently playing in theaters. 
      Each object must have the following exact keys:
      - id (a unique random integer)
      - title (string)
      - overview (a short 2-sentence synopsis)
      - release_date (YYYY-MM-DD format)
      - poster_path (a single descriptive keyword for the poster image, e.g., 'cyberpunk', 'dragon', 'romance', 'space')
      - backdrop_path (a single descriptive keyword for a wide background image)
      - runtime (integer, minutes)
      - genres (array of objects with 'id' and 'name' like TMDB)
      
      Return ONLY the raw JSON array. Do not include markdown formatting like \`\`\`json.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      const movies = JSON.parse(response.text || "[]");
      
      // Map the keywords to picsum image URLs
      const formattedMovies = movies.map((m: any) => ({
        ...m,
        poster_path: `https://picsum.photos/seed/${m.poster_path}/500/750`,
        backdrop_path: `https://picsum.photos/seed/${m.backdrop_path}/1920/1080`
      }));

      res.json({ results: formattedMovies });
    } catch (error: any) {
      console.error("Gemini API Error:", error.message);
      
      // Fallback to high-quality mock data if Gemini fails
      console.log("Using fallback mock data for movies...");
      const fallbackMovies = [
        { id: 101, title: "Zoro: The Beginning", overview: "The origin story of the legendary swordsman in a futuristic world.", release_date: "2026-03-24", poster_path: "https://picsum.photos/seed/swords/500/750", backdrop_path: "https://picsum.photos/seed/dojo/1920/1080", runtime: 124, genres: [{id: 28, name: "Action"}, {id: 12, name: "Adventure"}] },
        { id: 102, title: "Neon Nights", overview: "A detective must solve a high-stakes mystery in a cyberpunk city.", release_date: "2026-04-01", poster_path: "https://picsum.photos/seed/neon/500/750", backdrop_path: "https://picsum.photos/seed/city/1920/1080", runtime: 110, genres: [{id: 80, name: "Crime"}, {id: 18, name: "Drama"}] },
        { id: 103, title: "The Last Horizon", overview: "Space explorers find a new home, but discover they are not alone.", release_date: "2026-04-15", poster_path: "https://picsum.photos/seed/space/500/750", backdrop_path: "https://picsum.photos/seed/galaxy/1920/1080", runtime: 145, genres: [{id: 878, name: "Sci-Fi"}, {id: 12, name: "Adventure"}] }
      ];
      
      res.json({ results: fallbackMovies });
    }
  });

  // TMDB Proxy
  app.get("/api/movies/*", async (req, res) => {
    const tmdbPath = req.params[0];
    const tmdbApiKey = process.env.TMDB_API_KEY;

    if (!tmdbApiKey) {
      console.error("TMDB Proxy Error: TMDB_API_KEY is not configured");
      return res.status(500).json({ error: "TMDB_API_KEY is not configured" });
    }

    // Masked logging for security
    const maskedKey = tmdbApiKey.length > 10 
      ? `${tmdbApiKey.substring(0, 8)}...${tmdbApiKey.substring(tmdbApiKey.length - 8)}`
      : tmdbApiKey;
    console.log(`TMDB Proxy: Using Key [${maskedKey}] (Length: ${tmdbApiKey.length})`);

    try {
      // Determine if this is a v3 API Key or a v4 Read Access Token
      // v3 keys are 32 chars, v4 tokens are long JWTs
      const isAccessToken = tmdbApiKey.length > 50;
      
      const config: any = {
        params: { ...req.query },
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        timeout: 10000
      };

      if (isAccessToken) {
        config.headers['Authorization'] = `Bearer ${tmdbApiKey}`;
      } else {
        config.params['api_key'] = tmdbApiKey;
      }

      const response = await axios.get(`https://api.themoviedb.org/3/${tmdbPath}`, config);
      res.json(response.data);
    } catch (error: any) {
      const status = error.response?.status || 500;
      const message = error.response?.data?.status_message || error.message;
      
      console.error(`TMDB Proxy Error [${status}]:`, message);
      
      res.status(status).json({ 
        error: message,
        status: status,
        path: tmdbPath
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
