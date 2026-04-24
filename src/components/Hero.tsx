import React from "react";
import { Play, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Movie } from "@/constants/movies";

interface HeroProps {
  movie: Movie;
  onInfoClick: (movie: Movie) => void;
  onPlayClick: () => void;
}

export default function Hero({ movie, onInfoClick, onPlayClick }: HeroProps) {
  const title = movie.title || movie.name || "Untitled";
  const imageUrl = movie.backdrop_path 
    ? (movie.backdrop_path.startsWith("http") ? movie.backdrop_path : `https://image.tmdb.org/t/p/original${movie.backdrop_path}`)
    : (movie.poster_path.startsWith("http") ? movie.poster_path : `https://image.tmdb.org/t/p/original${movie.poster_path}`);

  return (
    <div className="relative h-[520px] w-full">
      {/* Background Image/Video */}
      <img
        src={imageUrl}
        alt={title}
        className="h-full w-full object-cover"
        referrerPolicy="no-referrer"
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-netflix-black via-transparent to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-netflix-black via-transparent to-transparent" />

      {/* Content */}
      <div className="absolute bottom-[120px] left-[4%] flex max-w-[450px] flex-col gap-3">
        <h1 className="text-[56px] font-[800] leading-[1] text-white">
          {title}
        </h1>
        <p className="text-[16px] leading-[1.4] text-[#efefef] drop-shadow-[2px_2px_4px_rgba(0,0,0,0.45)]">
          {movie.overview}
        </p>
        
        <div className="flex items-center gap-3">
          <Button 
            onClick={onPlayClick}
            className="flex items-center gap-2 rounded-[4px] bg-white px-6 py-[10px] text-[16px] font-bold text-black hover:bg-white/80"
          >
            ▶ Play
          </Button>
          <Button 
            variant="secondary"
            className="flex items-center gap-2 rounded-[4px] bg-[rgba(109,109,110,0.7)] px-6 py-[10px] text-[16px] font-bold text-white hover:bg-[rgba(109,109,110,0.5)]"
            onClick={() => onInfoClick(movie)}
          >
            ⓘ More Info
          </Button>
        </div>
      </div>
    </div>
  );
}
