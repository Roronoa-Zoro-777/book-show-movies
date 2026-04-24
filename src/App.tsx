import React, { useState, useEffect, Suspense } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { auth as firebaseAuth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import MovieRow from "@/components/MovieRow";
import MovieCard from "@/components/MovieCard";
import MovieModal from "@/components/MovieModal";
import TrailerPlayer from "@/components/TrailerPlayer";
import Login from "@/components/Login";
import { Movie, DUMMY_MOVIES } from "@/constants/movies";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { tmdbUrl } from "@/lib/tmdb";

// Lazy load booking components for code splitting
const BookingLanding = React.lazy(() => import("@/components/booking/BookingLanding"));
const TheaterSelection = React.lazy(() => import("./components/booking/TheaterSelection"));
const SeatSelection = React.lazy(() => import("./components/booking/SeatSelection"));
const Checkout = React.lazy(() => import("./components/booking/Checkout"));
const TicketView = React.lazy(() => import("./components/booking/Ticket"));
const MyBookings = React.lazy(() => import("./components/booking/MyBookings"));
const Watchlist = React.lazy(() => import("./components/Watchlist"));
const CategoryPage = React.lazy(() => import("./components/CategoryPage"));

// Loading component for suspense
function SuspenseFallback() {
  return (
    <div className="flex h-screen items-center justify-center bg-netflix-black">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-netflix-red border-t-transparent" />
    </div>
  );
}

function MainApp({ user, setUser }: { user: any, setUser: any }) {
  const [loading, setLoading] = useState(true);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [trending, setTrending] = useState<Movie[]>([]);
  const [topRated, setTopRated] = useState<Movie[]>([]);
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [playingTrailer, setPlayingTrailer] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchMovies();
      setLoading(false);
    }
  }, [user]);

  const fetchMovies = async () => {
    try {
      const responses = await Promise.all([
        fetch(tmdbUrl("trending/movie/week")),
        fetch(tmdbUrl("movie/top_rated")),
        fetch(tmdbUrl("movie/popular")),
      ]);

      const data = await Promise.all(responses.map(async (res) => {
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.error || `Server responded with ${res.status}`);
        }
        return res.json();
      }));

      const [trendingRes, topRatedRes, popularRes] = data;

      if (trendingRes.results) setTrending(trendingRes.results);
      if (topRatedRes.results) setTopRated(topRatedRes.results);
      if (popularRes.results) setMovies(popularRes.results);
    } catch (error: any) {
      console.error("Failed to fetch movies, using dummy data:", error.message);
      setTrending(DUMMY_MOVIES.slice(0, 10));
      setTopRated(DUMMY_MOVIES.slice(5, 15));
      setMovies(DUMMY_MOVIES.slice(10, 20));
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query) {
      setSearchResults([]);
      return;
    }

    try {
      const response = await fetch(tmdbUrl(`search/multi`, { query }));
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with ${response.status}`);
      }
      
      const data = await response.json();
      if (data.results) {
        setSearchResults(data.results.filter((m: any) => m.backdrop_path || m.poster_path));
      }
    } catch (error: any) {
      console.error("Search failed:", error.message);
    }
  };

  const handleMovieClick = (movie: Movie) => {
    setSelectedMovie(movie);
    setIsModalOpen(true);
  };

  const handlePlay = async (movie: Movie) => {
    try {
      const type = movie.media_type || (movie.title ? "movie" : "tv");
      const response = await fetch(tmdbUrl(`${type}/${movie.id}/videos`));
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with ${response.status}`);
      }
      
      const data = await response.json();
      
      const trailerVideo = data.results?.find(
        (video: any) => video.type === "Trailer" && video.site === "YouTube"
      );
      
      if (trailerVideo) {
        setPlayingTrailer(trailerVideo.key);
        setIsModalOpen(false);
      } else {
        alert("Trailer not available for this title.");
      }
    } catch (error: any) {
      console.error("Failed to fetch trailer:", error);
      alert(`Failed to load trailer: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-netflix-black">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-netflix-red border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-netflix-black">
      <Navbar onSearch={handleSearch} />
      
      <main className="relative pb-24 lg:space-y-24">
        {searchQuery ? (
          <div className="pt-24 px-[4%]">
            <h2 className="mb-8 text-2xl font-bold text-white">Search results for "{searchQuery}"</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {searchResults.map((movie) => (
                <MovieCard key={movie.id} movie={movie} onClick={handleMovieClick} />
              ))}
            </div>
            {searchResults.length === 0 && (
              <p className="text-zinc-500">No results found.</p>
            )}
          </div>
        ) : (
          <>
            {trending.length > 0 ? (
              <Hero 
                movie={trending[0]} 
                onInfoClick={handleMovieClick} 
                onPlayClick={() => handlePlay(trending[0])}
              />
            ) : (
              <Skeleton className="h-[520px] w-full bg-zinc-800" />
            )}

            <section className="relative z-5 -mt-20 flex flex-col gap-12 px-[4%] md:gap-20">
              <MovieRow title="Trending Now" movies={trending} onMovieClick={handleMovieClick} />
              <MovieRow title="Top Rated" movies={topRated} onMovieClick={handleMovieClick} />
              <MovieRow title="Popular on Netflix" movies={movies} onMovieClick={handleMovieClick} />
              <MovieRow title="Action Movies" movies={trending.slice().reverse()} onMovieClick={handleMovieClick} />
            </section>
          </>
        )}
      </main>

      <MovieModal
        movie={selectedMovie}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onPlayClick={handlePlay}
      />

      {playingTrailer && (
        <TrailerPlayer 
          videoKey={playingTrailer} 
          onClose={() => setPlayingTrailer(null)} 
        />
      )}
    </div>
  );
}

export default function AppWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

function App() {
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    console.log("App: Initializing auth listener");
    
    // Firebase Auth listener
    const unsubscribe = onAuthStateChanged(firebaseAuth, (firebaseUser) => {
      if (firebaseUser) {
        console.log("App: User logged in:", firebaseUser.uid);
        setUser(firebaseUser);
      } else {
        console.log("App: No user logged in");
        setUser(null);
      }
      setAuthLoading(false);
    });

    const handleDemoLogin = () => {
      setUser({ id: "demo-user", email: "demo@example.com" });
    };
    
    const handleLogout = () => {
      setUser(null);
    };
    
    window.addEventListener("demo-login", handleDemoLogin);
    window.addEventListener("logout", handleLogout);

    return () => {
      unsubscribe();
      window.removeEventListener("demo-login", handleDemoLogin);
      window.removeEventListener("logout", handleLogout);
    };
  }, []);

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-netflix-black">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-netflix-red border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Login onDemoLogin={() => setUser({ id: "demo-user", email: "demo@example.com" })} />;
  }

  return (
    <BrowserRouter>
      <Suspense fallback={<SuspenseFallback />}>
        <Routes>
          <Route path="/" element={<MainApp user={user} setUser={setUser} />} />
          <Route path="/booking" element={<BookingLanding />} />
          <Route path="/booking/:movieId" element={<TheaterSelection />} />
          <Route path="/booking/:movieId/seats/:showtimeId" element={<SeatSelection user={user} />} />
          <Route path="/booking/checkout" element={<Checkout user={user} />} />
          <Route path="/my-bookings" element={
            <Suspense fallback={<SuspenseFallback />}>
              <MyBookings user={user} />
            </Suspense>
          } />
          <Route path="/my-list" element={<Watchlist />} />
          <Route path="/tv-shows" element={<CategoryPage title="TV Shows" endpoint="/api/movies/discover/tv?sort_by=popularity.desc" type="tv" />} />
          <Route path="/movies" element={<CategoryPage title="Movies" endpoint="/api/movies/discover/movie?sort_by=popularity.desc" type="movie" />} />
          <Route path="/new-popular" element={<CategoryPage title="New & Popular" endpoint="/api/movies/trending/all/week" type="movie" />} />
          <Route path="/kids" element={<CategoryPage title="Kids & Family" endpoint="/api/movies/discover/movie?with_genres=16" type="movie" />} />
          <Route path="/booking/ticket/:bookingId" element={<TicketView />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
