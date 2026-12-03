import React, { useState, useEffect } from 'react';
import { Play, Plus, Check } from 'lucide-react';
import { Drama } from '../types';
import { resolveVideoMetadata } from '../utils/videoMeta';

interface DramaCardProps {
  drama: Drama;
  onOpenDrama: (drama: Drama) => void;
  isBookmarked: boolean;
  onToggleBookmark: (drama: Drama, e: React.MouseEvent) => void;
  directLinkUrl?: string;
}

export const DramaCard: React.FC<DramaCardProps> = ({
  drama,
  onOpenDrama,
  isBookmarked,
  onToggleBookmark,
  directLinkUrl,
}) => {
  const [currentPoster, setCurrentPoster] = useState<string>(drama.poster);
  const [currentTitle, setCurrentTitle] = useState<string>(drama.title);

  useEffect(() => {
    let isMounted = true;
    setCurrentPoster(drama.poster);
    setCurrentTitle(drama.title);

    if (drama.embedUrl) {
      resolveVideoMetadata(drama.embedUrl).then((meta) => {
        if (!isMounted || !meta) return;
        if (meta.poster) setCurrentPoster(meta.poster);
        if (meta.title) setCurrentTitle(meta.title);
      });
    }

    return () => {
      isMounted = false;
    };
  }, [drama.poster, drama.title, drama.embedUrl]);

  const watchUrl = `/?watch=${encodeURIComponent(drama.id)}`;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
    }
    onOpenDrama({
      ...drama,
      title: currentTitle,
      poster: currentPoster,
    });
  };

  return (
    <a
      id={`drama-card-${drama.id}`}
      href={watchUrl}
      onClick={handleClick}
      className="group cursor-pointer flex flex-col transition-all duration-300 transform hover:-translate-y-1.5 focus:outline-none no-underline"
    >
      {/* Poster Container */}
      <div className="relative w-full aspect-[2/3] rounded-2xl overflow-hidden bg-slate-800 shadow-md border border-slate-800/70 [html:not(.dark)_&]:border-slate-200 group-hover:shadow-xl group-hover:shadow-rose-950/20 group-hover:border-rose-500/40 transition-all">
        {/* Poster Image */}
        <img
          src={currentPoster}
          alt={drama.title}
          loading="lazy"
          onError={() => {
            if (currentPoster !== drama.poster && drama.poster) {
              setCurrentPoster(drama.poster);
            }
          }}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Gradient shadow overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0e]/90 via-transparent to-[#0b0b0e]/30 pointer-events-none" />

        {/* Top Right Status "🔥 HOT" Badge */}
        {drama.isTrending && (
          <div className="absolute top-2.5 right-2.5 z-10">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wider bg-gradient-to-r from-orange-600 to-rose-600 backdrop-blur-md text-white border border-orange-400/40 shadow-md flex items-center gap-0.5">
              🔥 HOT
            </span>
          </div>
        )}

        {/* Hover Center Play Button Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40 backdrop-blur-[2px] p-2 text-center gap-2">
          <div className="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-5 h-5 fill-white ml-0.5" />
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[11px] font-bold text-white border border-white/20 shadow-md">
            <span>Tonton Sekarang</span>
          </span>
        </div>

        {/* Bottom Hover/Touch Bookmark '+' Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleBookmark(drama, e);
          }}
          title={isBookmarked ? 'Hapus dari Daftar Saya' : 'Tambah ke Daftar Saya'}
          className={`absolute bottom-2.5 right-2.5 z-20 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all ${
            isBookmarked
              ? 'bg-rose-600 text-white shadow-md'
              : 'bg-black/60 text-white hover:bg-rose-600 border border-white/20'
          }`}
        >
          {isBookmarked ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </button>

        {/* Quality pill bottom left */}
        <div className="absolute bottom-2.5 left-2.5 z-10">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 bg-black/50 px-1.5 py-0.5 rounded border border-white/10">
            FHD
          </span>
        </div>
      </div>

      {/* Drama Details Below Card */}
      <div className="mt-2.5 flex flex-col">
        <h3
          title={currentTitle}
          className="text-sm font-bold text-slate-100 [html:not(.dark)_&]:text-slate-900 group-hover:text-rose-500 transition-colors line-clamp-1 leading-snug"
        >
          {currentTitle}
        </h3>
        <div className="text-xs text-slate-400 [html:not(.dark)_&]:text-slate-500 mt-0.5">
          <span className="line-clamp-1">
            {drama.genres.length > 0
              ? `${drama.year} · ${drama.genres.slice(0, 2).join(', ')}`
              : drama.year}
          </span>
        </div>
      </div>
    </a>
  );
};
