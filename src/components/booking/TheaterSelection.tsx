import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { Movie, DUMMY_MOVIES } from '@/constants/movies';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Clock, ChevronLeft, Calendar as CalendarIcon } from 'lucide-react';
import { tmdbUrl } from '@/lib/tmdb';

const MUMBAI_THEATERS = [
  { id: 'm1', name: 'PVR ICON: Oberoi Mall', address: 'Goregaon, Mumbai', distance: '2.1 km' },
  { id: 'm2', name: 'INOX: R-City Mall', address: 'Ghatkopar West', distance: '4.5 km' },
  { id: 'm3', name: 'Cinepolis: Andheri', address: 'Fun Republic Mall, Andheri West', distance: '6.0 km' },
  { id: 'm4', name: 'Carnival: Imax Wadala', address: 'Bhakti Park, Wadala', distance: '8.2 km' },
];

const DELHI_THEATERS = [
  { id: 'd1', name: 'PVR: Select City Walk', address: 'Saket, New Delhi', distance: '1.5 km' },
  { id: 'd2', name: 'INOX: Nehru Place', address: 'Epicuria, Nehru Place', distance: '3.0 km' },
  { id: 'd3', name: 'Cinepolis: DLF Avenue', address: 'Saket', distance: '2.0 km' },
  { id: 'd4', name: 'PVR: Vasant Kunj', address: 'Ambience Mall', distance: '7.5 km' },
];

const BANGALORE_THEATERS = [
  { id: 'b1', name: 'PVR: Orion Mall', address: 'Brigade Gateway, Malleshwaram', distance: '1.2 km' },
  { id: 'b2', name: 'INOX: Lido Mall', address: 'Ulsoor, MG Road', distance: '3.5 km' },
  { id: 'b3', name: 'Cinepolis: Royal Meenakshi Mall', address: 'Bannerghatta Main Road', distance: '5.0 km' },
  { id: 'b4', name: 'PVR: Forum Mall', address: 'Koramangala', distance: '6.2 km' },
  { id: 'b5', name: 'Urvashi Cinema', address: 'Lalbagh Road, Siddaiah Road', distance: '7.1 km' },
];

const HYDERABAD_THEATERS = [
  { id: 'h1', name: 'AMB Cinemas', address: 'Gachibowli', distance: '3.2 km' },
  { id: 'h2', name: 'PVR: Inorbit Mall', address: 'Cyberabad, Madhapur', distance: '4.8 km' },
  { id: 'h3', name: 'Prasads IMAX', address: 'Necklace Road', distance: '9.0 km' },
  { id: 'h4', name: 'INOX: GVK One Mall', address: 'Banjara Hills', distance: '6.5 km' },
];

const CHENNAI_THEATERS = [
  { id: 'c1', name: 'Sathyam Cinemas (SPI)', address: 'Royapettah', distance: '2.5 km' },
  { id: 'c2', name: 'PVR: VR Mall', address: 'Anna Nagar', distance: '5.1 km' },
  { id: 'c3', name: 'INOX: Express Avenue', address: 'Royapettah', distance: '3.0 km' },
  { id: 'c4', name: 'Kamala Cinemas', address: 'Vadapalani', distance: '6.8 km' },
];

const KOLKATA_THEATERS = [
  { id: 'k1', name: 'INOX: South City Mall', address: 'Prince Anwar Shah Road', distance: '1.8 km' },
  { id: 'k2', name: 'PVR: Diamond Plaza', address: 'Jessore Road', distance: '4.5 km' },
  { id: 'k3', name: 'Cinepolis: Acropolis Mall', address: 'Rajdanga Main Road', distance: '3.7 km' },
  { id: 'k4', name: 'INOX: Quest Mall', address: 'Syed Amir Ali Ave', distance: '5.5 km' },
];

const DEFAULT_THEATERS = [
  { id: 't1', name: 'Zoro Multiplex Downtown', address: 'City Center', distance: '1.2 km' },
  { id: 't2', name: 'Starlight Cinemas', address: 'West End', distance: '3.5 km' },
  { id: 't3', name: 'Grand Galaxy Theater', address: 'North Park', distance: '5.0 km' },
];

const SHOWTIMES = ['10:30 AM', '01:15 PM', '04:00 PM', '07:30 PM', '10:15 PM'];

export default function TheaterSelection() {
  const { movieId } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  // City can be changed in-page — initialize from URL param
  const [city, setCity] = useState(searchParams.get('city') || 'Mumbai');
  const [showCityPicker, setShowCityPicker] = useState(false);
  const cityPickerRef = useRef<HTMLDivElement>(null);

  // Close city picker on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (cityPickerRef.current && !cityPickerRef.current.contains(e.target as Node)) {
        setShowCityPicker(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);
  
  // Try to get movie from state first (passed from navigation)
  const [movie, setMovie] = useState<Movie | null>(location.state?.movie || null);
  const [loading, setLoading] = useState(!location.state?.movie);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const getTheatersForCity = (cityName: string) => {
    switch (cityName.toLowerCase()) {
      case 'mumbai': return MUMBAI_THEATERS;
      case 'delhi': return DELHI_THEATERS;
      case 'bengaluru':
      case 'bangalore': return BANGALORE_THEATERS;
      case 'hyderabad': return HYDERABAD_THEATERS;
      case 'chennai': return CHENNAI_THEATERS;
      case 'kolkata': return KOLKATA_THEATERS;
      default: return DEFAULT_THEATERS;
    }
  };

  const theatersList = getTheatersForCity(city);

  useEffect(() => {
    // If we already have the movie from state, don't fetch
    if (movie) return;

    const fetchMovie = async () => {
      try {
        const res = await fetch(`/api/movies/movie/${movieId}`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setMovie(data);
      } catch (error) {
        console.error("Failed to fetch movie details, using dummy data:", error);
        const dummyMovie = DUMMY_MOVIES.find(m => m.id.toString() === movieId) || DUMMY_MOVIES[0];
        setMovie(dummyMovie);
      } finally {
        setLoading(false);
      }
    };
    if (movieId) fetchMovie();
  }, [movieId, movie]);

  const handleShowtimeSelect = (theaterId: string, time: string) => {
    // Create a unique showtime ID based on movie, theater, date, and time
    const dateStr = selectedDate.toISOString().split('T')[0];
    const showtimeId = `${movieId}-${theaterId}-${dateStr}-${time.replace(/[: ]/g, '')}`;
    
    navigate(`/booking/${movieId}/seats/${showtimeId}?theaterId=${theaterId}&time=${encodeURIComponent(time)}&date=${dateStr}`, {
      state: { movie }
    });
  };

  const dates = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-netflix-black text-white p-6">
        <Skeleton className="h-64 w-full bg-zinc-800 rounded-xl mb-8" />
        <Skeleton className="h-32 w-full bg-zinc-800 rounded-xl mb-4" />
        <Skeleton className="h-32 w-full bg-zinc-800 rounded-xl" />
      </div>
    );
  }

  if (!movie) return <div className="text-white p-6">Movie not found</div>;

  return (
    <div className="min-h-screen bg-netflix-black text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-md border-b border-zinc-800 px-4 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-xl font-bold truncate">{movie.title}</h1>
            <p className="text-sm text-zinc-400">Showing theaters in {city}</p>
          </div>
        </div>

        {/* City Picker */}
        <div className="relative" ref={cityPickerRef}>
          <button
            onClick={() => setShowCityPicker(!showCityPicker)}
            className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 hover:border-netflix-red rounded-full px-4 py-2 text-sm font-bold transition-all"
          >
            <MapPin className="w-4 h-4 text-netflix-red" />
            {city}
            <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
              <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          {showCityPicker && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl overflow-hidden z-10">
              {['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata'].map(c => (
                <button
                  key={c}
                  onClick={() => { setCity(c); setShowCityPicker(false); }}
                  className={`w-full text-left px-4 py-3 text-sm font-medium flex items-center gap-2 transition-colors ${
                    city === c 
                      ? 'bg-netflix-red text-white' 
                      : 'text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  <MapPin className="w-3 h-3" />
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Movie Info Banner */}
      <div className="relative h-64 md:h-80 w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-netflix-black via-netflix-black/60 to-transparent z-10" />
        <img 
          src={movie.backdrop_path?.startsWith('http') ? movie.backdrop_path : `https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
          alt={movie.title}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-0 left-0 z-20 p-6 flex items-end gap-6">
          <img 
            src={movie.poster_path?.startsWith('http') ? movie.poster_path : `https://image.tmdb.org/t/p/w200${movie.poster_path}`}
            alt={movie.title}
            className="w-24 md:w-32 rounded-lg shadow-2xl hidden sm:block"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              {movie.genres?.map((g: any) => (
                <span key={g.id} className="px-2 py-1 bg-zinc-800/80 rounded text-xs font-medium border border-zinc-700">
                  {g.name}
                </span>
              ))}
              <span className="px-2 py-1 bg-netflix-red/20 text-netflix-red rounded text-xs font-bold border border-netflix-red/30">
                {movie.runtime} min
              </span>
            </div>
            <p className="text-zinc-300 text-sm md:text-base max-w-2xl line-clamp-2">{movie.overview}</p>
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Date Selector */}
        <div className="flex gap-3 overflow-x-auto pb-6 scrollbar-hide">
          {dates.map((date, i) => {
            const isSelected = date.toDateString() === selectedDate.toDateString();
            return (
              <button
                key={i}
                onClick={() => setSelectedDate(date)}
                className={`flex flex-col items-center justify-center min-w-[80px] p-3 rounded-xl border transition-all ${
                  isSelected 
                    ? 'bg-netflix-red border-netflix-red text-white' 
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600'
                }`}
              >
                <span className="text-xs uppercase font-semibold mb-1">
                  {date.toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
                <span className="text-xl font-bold">
                  {date.getDate()}
                </span>
                <span className="text-xs mt-1">
                  {date.toLocaleDateString('en-US', { month: 'short' })}
                </span>
              </button>
            );
          })}
        </div>

        {/* Theaters List */}
        <div className="space-y-6 mt-4">
          {theatersList.map((theater) => (
            <div key={theater.id} className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    {theater.name}
                  </h3>
                  <p className="text-sm text-zinc-400 flex items-center gap-1 mt-1">
                    <MapPin className="w-4 h-4" /> {theater.address} • {theater.distance} away
                  </p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3">
                {SHOWTIMES.map((time) => (
                  <button
                    key={time}
                    onClick={() => handleShowtimeSelect(theater.id, time)}
                    className="px-4 py-2 bg-zinc-800 hover:bg-netflix-red hover:text-white border border-zinc-700 hover:border-netflix-red rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                  >
                    <Clock className="w-4 h-4" />
                    {time}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
