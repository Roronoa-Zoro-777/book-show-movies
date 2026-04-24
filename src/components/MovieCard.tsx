import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Check, Star, Ticket as TicketIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Movie } from "@/constants/movies";
import { cn } from "@/lib/utils";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { addToWatchlist, removeFromWatchlist } from "@/lib/db";

interface MovieCardProps {
  movie: Movie;
  onClick: (movie: Movie) => void;
  key?: React.Key;
  showRemoveButton?: boolean;
  onRemoved?: (movieId: number | string) => void;
}

export default function MovieCard({ movie, onClick, showRemoveButton = false, onRemoved }: MovieCardProps) {
  const navigate = useNavigate();
  const title = movie.title || movie.name || "Untitled";
  const releaseDate = movie.release_date || movie.first_air_date || "";
  const imageUrl = movie.backdrop_path 
    ? (movie.backdrop_path.startsWith("http") ? movie.backdrop_path : `https://image.tmdb.org/t/p/w500${movie.backdrop_path}`)
    : (movie.poster_path?.startsWith("http") ? movie.poster_path : `https://image.tmdb.org/t/p/w500${movie.poster_path}`);

  const [isInList, setIsInList] = React.useState(false);
  const [showSaveAnimation, setShowSaveAnimation] = React.useState(false);
  const [showRemoveAnimation, setShowRemoveAnimation] = React.useState(false);

  React.useEffect(() => {
    const checkWatchlist = async () => {
      if (!auth.currentUser) return;
      try {
        const docId = `${auth.currentUser.uid}_${movie.id}`;
        const ref = doc(db, 'watchlist', docId);
        const snap = await getDoc(ref);
        if (snap.exists()) setIsInList(true);
      } catch (e) {
        // fail silently for quotas
      }
    };
    checkWatchlist();
  }, [movie.id]);

  const handleListToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!auth.currentUser) {
      alert("Please login first to use the Watchlist!");
      return;
    }
    const uid = auth.currentUser.uid;
    if (isInList) {
      const success = await removeFromWatchlist(uid, movie.id);
      if (success) setIsInList(false);
    } else {
      const success = await addToWatchlist(uid, movie);
      if (success) {
        setIsInList(true);
        setShowSaveAnimation(true);
        setTimeout(() => setShowSaveAnimation(false), 2000);
      }
    }
  };

  const handleRemove = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!auth.currentUser) return;
    setShowRemoveAnimation(true);
    setTimeout(async () => {
      const success = await removeFromWatchlist(auth.currentUser!.uid, movie.id);
      if (success && onRemoved) onRemoved(movie.id);
    }, 500);
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="group relative aspect-video w-full cursor-pointer bg-zinc-900 rounded-xl overflow-hidden shadow-[0_4px_15px_rgba(0,0,0,0.5)] transition-shadow duration-300 hover:ring-2 hover:ring-netflix-red/80 hover:shadow-[0_0_25px_rgba(229,9,20,0.6)]"
      onClick={() => onClick(movie)}
    >
      <img
        src={imageUrl}
        alt={title}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        referrerPolicy="no-referrer"
      />
      
      {/* Top Right: Rating Badge */}
      <div className="absolute top-2 right-2 z-20 flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-md px-2 py-1 text-xs font-bold text-yellow-400 border border-white/10 shadow-lg">
        <Star className="h-3 w-3 fill-yellow-400" />
        {(movie.vote_average || 0).toFixed(1)}
      </div>

      {/* Slide-Up Info Overlay */}
      <div className="absolute inset-0 z-10 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/40 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <motion.div 
          className="flex flex-col gap-2 translate-y-4 group-hover:translate-y-0 transition-transform duration-300"
        >
          <h3 className="font-bold text-white text-sm md:text-base line-clamp-1 drop-shadow-md">
            {title}
          </h3>
          
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
            <span className="text-green-400 drop-shadow-md">New</span>
            <span>{releaseDate.split("-")[0]}</span>
          </div>

          {/* Quick Book & Play Actions */}
          <div className="mt-1 flex items-center justify-between gap-2">
            <button 
              className="flex-1 flex items-center justify-center gap-1 rounded bg-white py-1.5 text-xs font-bold text-black transition-colors hover:bg-neutral-300 shadow-md"
              onClick={(e) => { 
                e.stopPropagation(); 
                navigate(`/booking/${movie.id}`, { state: { movie } });
              }}
            >
              <TicketIcon className="h-4 w-4" />
              Quick Book
            </button>
            {showRemoveButton ? (
              <button 
                className="flex h-8 w-8 items-center justify-center rounded-full border border-red-500/70 bg-red-500/20 backdrop-blur-sm transition-colors hover:bg-red-500 hover:border-red-400 shadow-md"
                onClick={handleRemove}
                title="Remove from My List"
              >
                <span className="text-sm leading-none">✕</span>
              </button>
            ) : (
              <button 
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/50 bg-black/40 backdrop-blur-sm transition-colors hover:bg-white/20 hover:border-white shadow-md relative"
                onClick={handleListToggle}
                title="Save to My List"
              >
                {isInList ? (
                  <Check className="h-4 w-4 text-white" />
                ) : (
                  <span className="text-sm leading-none pt-[1px]">🎁</span>
                )}
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Save Animation Popup Overlay */}
      <AnimatePresence>
        {showSaveAnimation && (
          <motion.div 
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, y: -20 }}
            exit={{ scale: 1.2, opacity: 0 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm rounded-xl"
          >
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1, rotate: 360 }}
              transition={{ type: "spring", stiffness: 200, damping: 10 }}
              className="w-16 h-16 bg-netflix-red rounded-full flex items-center justify-center mb-2 shadow-[0_0_20px_rgba(229,9,20,0.8)]"
            >
              <Check className="w-8 h-8 text-white" />
            </motion.div>
            <span className="text-white font-bold text-sm drop-shadow-md bg-black/50 px-3 py-1 rounded-full">Saved to My List</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Remove Animation Overlay */}
      <AnimatePresence>
        {showRemoveAnimation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-red-900/70 backdrop-blur-sm rounded-xl"
          >
            <motion.div
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center mb-2 shadow-[0_0_20px_rgba(220,38,38,0.9)]"
            >
              <span className="text-white text-2xl font-bold">✕</span>
            </motion.div>
            <span className="text-white font-bold text-sm bg-black/50 px-3 py-1 rounded-full">Removed</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent subtle gradient at bottom so title is optionally readable. Actually, keep clean! */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent opacity-100 group-hover:opacity-0 transition-opacity duration-300 pointer-events-none" />
      <h3 className="absolute bottom-3 left-3 right-3 font-bold text-white text-sm line-clamp-1 drop-shadow-lg opacity-100 group-hover:opacity-0 transition-opacity duration-300 pointer-events-none">
        {title}
      </h3>
    </motion.div>
  );
}
