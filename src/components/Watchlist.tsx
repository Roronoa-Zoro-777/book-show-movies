import React, { useState, useEffect } from 'react';
import { Bookmark, Play } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { getWatchlist } from '@/lib/db';
import Navbar from './Navbar';
import Hero from './Hero';
import MovieRow from './MovieRow';
import MovieModal from './MovieModal';
import TrailerPlayer from './TrailerPlayer';
import { Movie } from '@/constants/movies';
import { Skeleton } from './ui/skeleton';
import { tmdbUrl } from '@/lib/tmdb';

export default function Watchlist() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [playingTrailer, setPlayingTrailer] = useState<string | null>(null);

  useEffect(() => {
    const fetchMyList = async () => {
      setLoading(true);
      if (!auth.currentUser) {
        setLoading(false);
        return;
      }
      try {
        const watchlistMovies = await getWatchlist(auth.currentUser.uid);
        setMovies(watchlistMovies);
      } catch (error) {
        console.error("Failed to load watchlist", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyList();
  }, []);

  const handleMovieClick = (movie: Movie) => {
    setSelectedMovie(movie);
    setIsModalOpen(true);
  };

  const handleMovieRemoved = (movieId: number | string) => {
    setMovies(prev => prev.filter(m => m.id !== movieId));
  };

  const handlePlay = async (movie: Movie) => {
    try {
      const mediaType = movie.media_type || 'movie';
      const response = await fetch(tmdbUrl(`${mediaType}/${movie.id}/videos`));
      if (!response.ok) throw new Error(`Server responded with ${response.status}`);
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

  return (
    <div className="relative min-h-screen bg-netflix-black text-white">
      <Navbar onSearch={() => {}} />
      <main className="relative pb-24 lg:space-y-24">
        {loading ? (
          <div className="pt-24 px-[4%]">
            <Skeleton className="h-[520px] w-full bg-zinc-800" />
          </div>
        ) : movies.length === 0 ? (
          <div className="pt-32 px-[4%] max-w-4xl mx-auto">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-20 text-center">
              <div className="w-24 h-24 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-8">
                <Bookmark className="w-12 h-12 text-zinc-500" />
              </div>
              <h2 className="text-3xl font-bold mb-4">Your list is empty</h2>
              <p className="text-zinc-400 mb-10 max-w-md mx-auto text-lg">
                Add movies and TV shows to your list so you can easily find them later.
              </p>
              <button 
                onClick={() => window.location.href = '/'}
                className="bg-white text-black px-8 py-3 rounded-md font-bold hover:bg-zinc-200 transition-colors flex items-center gap-2 mx-auto"
              >
                <Play className="w-5 h-5 fill-black" />
                Browse Movies
              </button>
            </div>
          </div>
        ) : (
          <>
            <Hero 
              movie={movies[0]} 
              onInfoClick={handleMovieClick} 
              onPlayClick={() => handlePlay(movies[0])}
            />

            <section className="relative z-5 -mt-20 flex flex-col gap-12 px-[4%] md:gap-20">
              <MovieRow 
                title="Your Watchlist" 
                movies={movies} 
                onMovieClick={handleMovieClick} 
                showRemoveButton={true}
                onMovieRemoved={handleMovieRemoved}
              />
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
