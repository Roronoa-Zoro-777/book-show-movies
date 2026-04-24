import React, { useRef, useState, MouseEvent, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { Movie } from "@/constants/movies";
import MovieCard from "./MovieCard";
import { cn } from "@/lib/utils";

interface MovieRowProps {
  title: string;
  movies: Movie[];
  onMovieClick: (movie: Movie) => void;
  showRemoveButton?: boolean;
  onMovieRemoved?: (movieId: number | string) => void;
}

export default function MovieRow({ title, movies, onMovieClick, showRemoveButton = false, onMovieRemoved }: MovieRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [isMoved, setIsMoved] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleClick = (direction: "left" | "right") => {
    setIsMoved(true);
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === "left" ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      rowRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  const handleMouseDown = (e: MouseEvent) => {
    setIsDragging(true);
    if (rowRef.current) {
      setStartX(e.pageX - rowRef.current.offsetLeft);
      setScrollLeft(rowRef.current.scrollLeft);
    }
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    if (rowRef.current) {
      const x = e.pageX - rowRef.current.offsetLeft;
      const walk = (x - startX) * 1.5; // Drag sensitivity
      rowRef.current.scrollLeft = scrollLeft - walk;
    }
  };

  // Detect scroll to show/hide left arrow
  useEffect(() => {
    const handleScroll = () => {
      if (rowRef.current && rowRef.current.scrollLeft > 0) {
        setIsMoved(true);
      } else {
        setIsMoved(false);
      }
    };
    const el = rowRef.current;
    if (el) el.addEventListener("scroll", handleScroll);
    return () => {
      if (el) el.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="space-y-2 py-4">
      <h2 className="w-56 cursor-pointer text-[20px] md:text-[24px] font-[700] text-[#e5e5e5] transition duration-200 hover:text-white px-4 md:px-8 drop-shadow-md">
        {title}
      </h2>
      <div className="group relative">
        <motion.button
          whileHover={{ scale: 1.05, opacity: 1, backgroundColor: "rgba(255,255,255,0.2)" }}
          whileTap={{ scale: 0.95 }}
          className={cn(
            "absolute top-0 bottom-0 left-0 z-40 m-auto h-[90%] w-10 md:w-14 cursor-pointer opacity-0 transition-opacity bg-black/30 backdrop-blur-md rounded-r-xl border-r border-y border-white/10 flex items-center justify-center",
            !isMoved && "hidden"
          )}
          onClick={() => handleClick("left")}
        >
          <ChevronLeft className="h-6 w-6 md:h-10 md:w-10 text-white drop-shadow-lg" />
        </motion.button>
        
        <div
          ref={rowRef}
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeave}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
          className="flex items-center gap-4 overflow-x-scroll py-4 px-4 md:px-8 scrollbar-hide snap-x snap-mandatory cursor-grab active:cursor-grabbing"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {movies.map((movie) => (
            <div key={movie.id} className="snap-center shrink-0 w-[calc(100%/1.5)] md:w-[calc(100%/3.2)] lg:w-[calc(100%/5.5)]">
              <MovieCard 
                movie={movie} 
                onClick={onMovieClick} 
                showRemoveButton={showRemoveButton}
                onRemoved={onMovieRemoved}
              />
            </div>
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.05, opacity: 1, backgroundColor: "rgba(255,255,255,0.2)" }}
          whileTap={{ scale: 0.95 }}
          className="absolute top-0 bottom-0 right-0 z-40 m-auto h-[90%] w-10 md:w-14 cursor-pointer opacity-40 md:opacity-0 transition-opacity group-hover:opacity-100 bg-black/30 backdrop-blur-md rounded-l-xl border-l border-y border-white/10 flex items-center justify-center"
          onClick={() => handleClick("right")}
        >
          <ChevronRight className="h-6 w-6 md:h-10 md:w-10 text-white drop-shadow-lg" />
        </motion.button>
      </div>
    </div>
  );
}
