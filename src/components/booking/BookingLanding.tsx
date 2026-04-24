import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Movie, DUMMY_MOVIES } from '@/constants/movies';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, MapPin, Search, Ticket as TicketIcon, ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { tmdbUrl } from '@/lib/tmdb';

export default function BookingLanding() {
  const [nowPlaying, setNowPlaying] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState('Mumbai');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();

  const fetchNowPlaying = async () => {
    setLoading(true);
    setIsSearching(false);
    try {
      const res = await fetch(tmdbUrl('movie/now_playing'));
      if (!res.ok) throw new Error('Failed to fetch from TMDB');
      const data = await res.json();
      if (data.results && data.results.length > 0) {
        setNowPlaying(data.results);
      } else {
        setNowPlaying(DUMMY_MOVIES.slice(0, 10));
      }
    } catch (error) {
      console.error("Failed to fetch now playing movies, using dummy data:", error);
      setNowPlaying(DUMMY_MOVIES.slice(0, 10));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setIsSearching(true);
    try {
      const res = await fetch(tmdbUrl('search/movie', { query: searchQuery }));
      if (!res.ok) throw new Error('Failed to fetch from TMDB');
      const data = await res.json();
      if (data.results) {
        setNowPlaying(data.results.filter((m: any) => m.poster_path)); // filter out movies without posters
      }
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchQuery === '') {
      fetchNowPlaying();
    }
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-netflix-black text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-md border-b border-zinc-800">
        <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-zinc-800 rounded-full transition-colors hover:text-white text-zinc-400">
              <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" />
            </button>
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
              <TicketIcon className="w-8 h-8 text-netflix-red" />
              <span className="hidden sm:inline text-2xl font-bold text-netflix-red tracking-tight">ZoroTickets</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center bg-zinc-900 border border-zinc-700/50 rounded-full px-4 py-2 focus-within:border-netflix-red focus-within:bg-black transition-all w-full max-w-[200px] lg:max-w-xs shadow-inner">
              <Search className="w-4 h-4 text-zinc-400 mr-2" />
              <input 
                type="text" 
                placeholder="Search movies..." 
                className="bg-transparent border-none outline-none text-sm text-zinc-200 placeholder-zinc-500 w-full"
                value={searchQuery}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="relative flex items-center bg-zinc-900 px-4 py-2 rounded-full border border-zinc-800 hover:border-zinc-600 transition-colors cursor-pointer group shadow-sm shrink-0">
              <MapPin className="w-4 h-4 text-netflix-red mr-2" />
              <select 
                className="bg-transparent text-sm font-bold outline-none text-white cursor-pointer appearance-none pr-6 focus:ring-0"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              >
                <option value="Mumbai" className="bg-zinc-900">Mumbai</option>
                <option value="Delhi" className="bg-zinc-900">Delhi</option>
                <option value="Bengaluru" className="bg-zinc-900">Bengaluru</option>
                <option value="Hyderabad" className="bg-zinc-900">Hyderabad</option>
                <option value="Chennai" className="bg-zinc-900">Chennai</option>
                <option value="Kolkata" className="bg-zinc-900">Kolkata</option>
              </select>
              <div className="absolute right-3 pointer-events-none text-zinc-400 group-hover:text-white transition-colors">
                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="text-4xl font-bold mb-2">
            {isSearching ? `Search Results for "${searchQuery}"` : `Now Showing in ${city}`}
          </h1>
          <p className="text-zinc-400">
            {isSearching ? 'Find and book tickets for any movie in the TMDB catalog.' : 'Book tickets for the latest theatrical releases. (Powered by TMDB)'}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {[...Array(10)].map((_, i) => (
              <Skeleton key={i} className="aspect-[2/3] w-full rounded-lg bg-zinc-800" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {nowPlaying.map((movie, idx) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group cursor-pointer flex flex-col gap-3"
                onClick={() => navigate(`/booking/${movie.id}?city=${encodeURIComponent(city)}`, { state: { movie } })}
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-lg shadow-lg">
                  <img
                    src={movie.poster_path?.startsWith('http') ? movie.poster_path : `https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={movie.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <button className="w-full bg-netflix-red text-black font-bold py-2 rounded hover:bg-green-500 transition-colors">
                      Book Tickets
                    </button>
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-lg truncate">{movie.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-zinc-400 mt-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(movie.release_date || '').getFullYear()}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
