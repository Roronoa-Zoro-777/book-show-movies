import React, { useState, useEffect } from 'react';
import { Movie, DUMMY_MOVIES } from '@/constants/movies';
import Navbar from './Navbar';
import Hero from './Hero';
import MovieRow from './MovieRow';
import { Skeleton } from './ui/skeleton';
import MovieModal from './MovieModal';
import TrailerPlayer from './TrailerPlayer';
import { tmdbUrl } from '@/lib/tmdb';

interface CategoryPageProps {
  title: string;
  endpoint: string;
  type?: 'movie' | 'tv';
}

export default function CategoryPage({ title, endpoint, type = 'movie' }: CategoryPageProps) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [playingTrailer, setPlayingTrailer] = useState<string | null>(null);

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      try {
        // Convert /api/movies/<path> endpoint prop -> tmdbUrl for production
        let fetchUrl = endpoint;
        const apiPrefix = '/api/movies/';
        if (endpoint.startsWith(apiPrefix)) {
          const rawPath = endpoint.slice(apiPrefix.length);
          // Split path from query string
          const [pathPart, queryPart] = rawPath.split('?');
          const extraParams: Record<string, string> = {};
          if (queryPart) {
            new URLSearchParams(queryPart).forEach((v, k) => { extraParams[k] = v; });
          }
          fetchUrl = tmdbUrl(pathPart, extraParams);
        }
        const res = await fetch(fetchUrl);
        if (!res.ok) throw new Error('Failed to fetch from TMDB');
        const data = await res.json();
        
        if (data.results && data.results.length > 0) {
          // Add media_type if not present so child components know if it's a TV show or Movie
          const results = data.results.map((item: any) => ({
            ...item,
            media_type: item.media_type || type
          }));
          setMovies(results);
        } else {
          setMovies(DUMMY_MOVIES);
        }
      } catch (error) {
        console.error(`Failed to fetch ${title}:`, error);
        setMovies(DUMMY_MOVIES);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [endpoint, title, type]);

  const handleMovieClick = (movie: Movie) => {
    setSelectedMovie(movie);
    setIsModalOpen(true);
  };

  const handlePlay = async (movie: Movie) => {
    try {
      const mediaType = movie.media_type || type;
      const response = await fetch(tmdbUrl(`${mediaType}/${movie.id}/videos`));
      
      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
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

  return (
    <div className="relative min-h-screen bg-netflix-black text-white">
      <Navbar onSearch={() => {}} />
      <main className="relative pb-24 lg:space-y-24">
        {loading ? (
          <div className="pt-24 px-[4%]">
            <Skeleton className="h-[520px] w-full bg-zinc-800" />
          </div>
        ) : movies.length > 0 ? (
          <>
            <Hero 
              movie={movies[0]} 
              onInfoClick={handleMovieClick} 
              onPlayClick={() => handlePlay(movies[0])}
            />

            <section className="relative z-5 -mt-20 flex flex-col gap-12 px-[4%] md:gap-20">
              <MovieRow title={`Trending in ${title}`} movies={movies.slice(1, 10)} onMovieClick={handleMovieClick} />
              {movies.length > 10 && (
                <MovieRow title="More to Explore" movies={movies.slice(10)} onMovieClick={handleMovieClick} />
              )}
            </section>
          </>
        ) : (
          <div className="pt-32 px-[4%]">
            <h2 className="text-3xl font-bold mb-4">No content found</h2>
            <p className="text-zinc-400 max-w-md">
              We couldn't find any titles for this category right now.
            </p>
          </div>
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
