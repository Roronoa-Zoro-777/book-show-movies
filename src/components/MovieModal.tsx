import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Play, Check } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { addToWatchlist, removeFromWatchlist } from "@/lib/db";
import { Movie } from "@/constants/movies";
import { Button } from "@/components/ui/button";
import { tmdbUrl } from "@/lib/tmdb";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

interface MovieModalProps {
  movie: Movie | null;
  isOpen: boolean;
  onClose: () => void;
  onPlayClick: (movie: Movie) => void;
}

export default function MovieModal({ movie, isOpen, onClose, onPlayClick }: MovieModalProps) {
  const [trailer, setTrailer] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!movie || !isOpen) {
      setTrailer(null);
      setIsPlaying(false);
      return;
    }

    const fetchTrailer = async () => {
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
          setTrailer(trailerVideo.key);
        }
      } catch (error: any) {
        console.error("Failed to fetch trailer:", error.message);
      }
    };

    fetchTrailer();
  }, [movie, isOpen]);

  const [isInList, setIsInList] = useState(false);
  const [showSaveAnimation, setShowSaveAnimation] = useState(false);

  useEffect(() => {
    const checkWatchlist = async () => {
      if (!auth.currentUser || !movie) return;
      try {
        const docId = `${auth.currentUser.uid}_${movie.id}`;
        const ref = doc(db, 'watchlist', docId);
        const snap = await getDoc(ref);
        if (snap.exists()) setIsInList(true);
      } catch (e) {
      }
    };
    if (isOpen) checkWatchlist();
  }, [movie, isOpen]);

  const handleListToggle = async () => {
    if (!auth.currentUser || !movie) {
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
        // Hide animation after 2.5 seconds
        setTimeout(() => setShowSaveAnimation(false), 2500);
      }
    }
  };

  if (!movie) return null;

  const title = movie.title || movie.name || "Untitled";
  const releaseDate = movie.release_date || movie.first_air_date || "";
  const imageUrl = movie.backdrop_path 
    ? (movie.backdrop_path.startsWith("http") ? movie.backdrop_path : `https://image.tmdb.org/t/p/original${movie.backdrop_path}`)
    : (movie.poster_path.startsWith("http") ? movie.poster_path : `https://image.tmdb.org/t/p/original${movie.poster_path}`);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[850px] overflow-hidden border border-glass-border bg-netflix-black p-0 text-white shadow-[0_24px_48px_rgba(0,0,0,0.5)] outline-none">
        <div className="relative aspect-video w-full">
          {trailer && isPlaying ? (
            <iframe
              src={`https://www.youtube.com/embed/${trailer}?autoplay=1&mute=0&controls=0&modestbranding=1&rel=0`}
              className="h-full w-full"
              allow="autoplay; encrypted-media"
              title="Trailer"
            />
          ) : (
            <>
              <img
                src={imageUrl}
                alt={title}
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-netflix-black via-transparent to-transparent" />
            </>
          )}
          
          <div className="absolute bottom-[30px] left-[32px] z-[2] flex flex-col gap-4">
            <h2 className="text-2xl font-bold md:text-4xl">{title}</h2>
            <div className="flex items-center gap-4 relative">
              <Button 
                onClick={() => onPlayClick(movie)}
                className="flex items-center gap-2 rounded-[4px] bg-white px-8 py-2 text-[18px] font-bold text-black hover:bg-white/80"
              >
                <Play className="h-6 w-6 fill-black" />
                Play
              </Button>
              <Button 
                onClick={() => setIsPlaying(!isPlaying)}
                variant="outline" 
                className="rounded-full border-white/50 bg-black/20 text-white hover:bg-white/10 backdrop-blur-md"
              >
                {isPlaying ? "Show Image" : "Preview Trailer"}
              </Button>
              <Button 
                onClick={handleListToggle}
                variant="outline" 
                className="rounded-full border-white/50 bg-black/40 text-white hover:bg-white/20 hover:border-white backdrop-blur-md w-12 h-12 p-0 flex items-center justify-center transition"
                title={isInList ? "Remove from My List" : "Save to My List"}
              >
                {isInList ? (
                  <Check className="h-6 w-6" />
                ) : (
                  <span className="text-xl">🎁</span>
                )}
              </Button>
              
              {/* Save Animation Popup Overlay relative to button area */}
              <AnimatePresence>
                {showSaveAnimation && (
                  <motion.div 
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1, y: -20 }}
                    exit={{ scale: 1.2, opacity: 0 }}
                    className="absolute left-1/2 -top-16 -translate-x-1/2 z-50 flex items-center gap-2 bg-black/80 border border-white/10 backdrop-blur-md rounded-2xl px-4 py-2 shadow-2xl whitespace-nowrap"
                  >
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1, rotate: 360 }}
                      transition={{ type: "spring", stiffness: 200, damping: 10, delay: 0.1 }}
                      className="w-6 h-6 bg-netflix-red rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(229,9,20,0.8)]"
                    >
                      <Check className="w-3 h-3 text-white stroke-[3px]" />
                    </motion.div>
                    <span className="text-white font-bold text-sm drop-shadow-md">Saved to My List</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="grid grid-cols-[2fr_1fr] gap-8 p-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-bold text-[#46d369]">98% Match</span>
              <span>{releaseDate.split("-")[0]}</span>
              <span className="border border-text-muted px-1 text-xs">16+</span>
              <span className="rounded-[2px] border border-white/40 px-1 text-[10px]">HD</span>
            </div>
            
            <p className="text-sm leading-[1.5] text-[#efefef]">
              {movie.overview}
            </p>
          </div>
          
          <div className="flex flex-col gap-3 text-[13px] text-text-muted">
            <p><b className="text-white">Rating:</b> {movie.vote_average.toFixed(1)} / 10</p>
            <p><b className="text-white">Genres:</b> Action, Sci-Fi, Adventure</p>
            <p><b className="text-white">This movie is:</b> Gritty, Exciting</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
