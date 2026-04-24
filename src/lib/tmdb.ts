/**
 * TMDB API client — calls the TMDB API directly from the browser.
 * In development the /api/movies proxy (server.ts) is used.
 * In production (Firebase Hosting) we call TMDB directly with the API key.
 */

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_KEY = import.meta.env.VITE_TMDB_API_KEY as string;

/**
 * Fetch from TMDB. Accepts the same path as the old /api/movies proxy.
 * e.g. tmdbFetch("trending/movie/week") or tmdbFetch("movie/now_playing")
 */
export async function tmdbFetch(path: string, params: Record<string, string> = {}): Promise<any> {
  // In dev, use the local server proxy to avoid CORS issues
  if (import.meta.env.DEV) {
    const query = new URLSearchParams(params).toString();
    const url = `/api/movies/${path}${query ? `?${query}` : ""}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Proxy error ${res.status}`);
    return res.json();
  }

  // In production, call TMDB directly
  const query = new URLSearchParams({ api_key: TMDB_KEY, ...params }).toString();
  const url = `${TMDB_BASE}/${path}?${query}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB error ${res.status}`);
  return res.json();
}

/**
 * Helper: construct the full /api/movies/* URL for fetch() calls
 * This keeps backward compatibility with components that still use fetch(url).
 */
export function tmdbUrl(path: string, params: Record<string, string> = {}): string {
  if (import.meta.env.DEV) {
    const query = new URLSearchParams(params).toString();
    return `/api/movies/${path}${query ? `?${query}` : ""}`;
  }
  const query = new URLSearchParams({ api_key: TMDB_KEY, ...params }).toString();
  return `https://api.themoviedb.org/3/${path}?${query}`;
}
