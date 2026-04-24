import React from "react";
import { X, ArrowLeft } from "lucide-react";

interface TrailerPlayerProps {
  videoKey: string;
  onClose: () => void;
}

export default function TrailerPlayer({ videoKey, onClose }: TrailerPlayerProps) {
  return (
    <div className="fixed inset-0 z-[100] flex h-screen w-screen items-center justify-center bg-black">
      <button
        onClick={onClose}
        className="absolute top-8 left-8 z-[110] flex items-center gap-2 text-white transition hover:text-gray-400"
      >
        <ArrowLeft className="h-8 w-8" />
        <span className="text-xl font-bold">Back</span>
      </button>

      <iframe
        src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&mute=0&controls=1&modestbranding=1&rel=0&showinfo=0`}
        className="h-full w-full border-none"
        allow="autoplay; encrypted-media; fullscreen"
        allowFullScreen
        title="Trailer Player"
      />
    </div>
  );
}
