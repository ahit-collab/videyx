import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Share2,
  Bookmark,
  Check,
  Download,
  AlertCircle,
  ChevronRight,
  Sparkles,
  Star,
  Settings as SettingsIcon,
  Sun,
  Moon,
  Copy
} from 'lucide-react';
import { Drama } from '../types';
import { NativeBannerAd } from './AdBanners';
import { resolveVideoMetadata } from '../utils/videoMeta';
import { triggerSmartlink } from '../utils/adManager';
import { extractEmbedSrc } from '../data/dramas';

interface WatchPageProps {
  drama: Drama;
  onBackToHome: () => void;
  isBookmarked: boolean;
  onToggleBookmark: (drama: Drama) => void;
  directLinkUrl?: string;
  nativeBannerScript?: string;
  onShowToast: (title: string, message: string, type?: 'info' | 'success' | 'warning') => void;
  allDramas: Drama[];
  onSelectDrama: (drama: Drama) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export const WatchPage: React.FC<WatchPageProps> = ({
  drama,
  onBackToHome,
  isBookmarked,
  onToggleBookmark,
  directLinkUrl,
  nativeBannerScript = '',
  onShowToast,
  allDramas,
  onSelectDrama,
  isDarkMode,
  onToggleTheme,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(180);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [quality, setQuality] = useState<'1080p' | '720p' | '480p'>('1080p');
  const [showSettings, setShowSettings] = useState(false);
  const [displayTitle, setDisplayTitle] = useState<string>(drama.title);
  const [currentPoster, setCurrentPoster] = useState<string>(drama.poster);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  // Update title & metadata
  useEffect(() => {
    setDisplayTitle(drama.title);
    setCurrentPoster(drama.poster);
    setCurrentTime(0);
    setIsPlaying(true);

    if (drama.embedUrl) {
      resolveVideoMetadata(drama.embedUrl).then((meta) => {
        if (meta?.title) setDisplayTitle(meta.title);
        if (meta?.poster) setCurrentPoster(meta.poster);
      });
    }

    // Scroll to top when watching
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.title = `Nonton ${drama.title} Subtitle Indonesia - X-VIDEY`;
  }, [drama]);

  const embedSrc = useMemo(() => {
    const candidate =
      drama.embedUrl ||
      (drama.videoUrl && !/\.(mp4|webm|ogg)(\?|$)/i.test(drama.videoUrl) ? drama.videoUrl : undefined);
    return extractEmbedSrc(candidate);
  }, [drama]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
      setIsPlaying(!isPlaying);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration || 180);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      const nextMuted = !isMuted;
      setIsMuted(nextMuted);
      videoRef.current.muted = nextMuted;
    } else {
      setIsMuted(!isMuted);
    }
  };

  const handleFullscreen = () => {
    if (playerContainerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        playerContainerRef.current.requestFullscreen().catch(() => {});
      }
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSettings(false);
    onShowToast('Kecepatan Video', `Kecepatan diatur ke ${speed}x`, 'info');
  };

  const handleQualityChange = (q: '1080p' | '720p' | '480p') => {
    setQuality(q);
    setShowSettings(false);
    onShowToast('Kualitas Video', `Kualitas diatur ke ${q} Ultra Clear`, 'success');
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?watch=${encodeURIComponent(drama.id)}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      onShowToast('Tautan Disalin', `Tautan nonton ${drama.title} berhasil disalin!`, 'success');
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Related dramas (falls back to other latest movies if no genres specified)
  const relatedDramas = useMemo(() => {
    const others = allDramas.filter((d) => d.id !== drama.id);
    if (drama.genres.length > 0) {
      const sameGenre = others.filter((d) => d.genres.some((g) => drama.genres.includes(g)));
      if (sameGenre.length > 0) return sameGenre.slice(0, 5);
    }
    return others.slice(0, 5);
  }, [allDramas, drama]);

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-slate-100 dark:bg-[#0b0b0e] dark:text-slate-100 [html:not(.dark)_&]:bg-[#f8fafc] [html:not(.dark)_&]:text-slate-900 transition-colors duration-300 pb-16">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0b0b0e]/95 border-b border-slate-800/80 [html:not(.dark)_&]:bg-white/95 [html:not(.dark)_&]:border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={onBackToHome}
              title="Kembali ke Beranda"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 [html:not(.dark)_&]:bg-slate-100 hover:bg-rose-600 hover:text-white [html:not(.dark)_&]:hover:bg-rose-600 [html:not(.dark)_&]:hover:text-white transition-all text-xs font-bold shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Katalog Drama</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="text-lg sm:text-xl font-black tracking-wider text-white [html:not(.dark)_&]:text-slate-900">
                X-VIDE<span className="text-rose-500">Y</span>
              </span>
              <span className="hidden md:inline text-xs px-2 py-0.5 rounded-md bg-rose-600/20 text-rose-400 font-bold border border-rose-600/30">
                Nonton Online
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              title="Salin Tautan"
              className="p-2 rounded-xl text-slate-300 hover:text-white [html:not(.dark)_&]:text-slate-700 [html:not(.dark)_&]:hover:text-slate-900 bg-slate-800/80 [html:not(.dark)_&]:bg-slate-100 hover:bg-slate-700 transition-colors"
            >
              <Copy className="w-4 h-4" />
            </button>

            <button
              onClick={onToggleTheme}
              title={isDarkMode ? 'Beralih ke Light Mode' : 'Beralih ke Night Mode'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-800 [html:not(.dark)_&]:border-slate-200 bg-slate-900/80 [html:not(.dark)_&]:bg-slate-100 text-slate-300 [html:not(.dark)_&]:text-slate-700 transition-all"
            >
              {isDarkMode ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-rose-400" />
                  <span className="hidden sm:inline text-[11px]">Night</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span className="hidden sm:inline text-[11px]">Light</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        {/* Breadcrumb row */}
        <nav className="flex items-center gap-2 text-xs text-slate-400 mb-3 overflow-x-auto whitespace-nowrap pb-1">
          <button onClick={onBackToHome} className="hover:text-rose-500 transition-colors">
            Beranda
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
          <span className="text-slate-500">{drama.genres[0] || 'Drama'}</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
          <span className="text-slate-200 [html:not(.dark)_&]:text-slate-800 font-semibold truncate max-w-[260px] sm:max-w-none">
            {displayTitle}
          </span>
        </nav>

        {/* Video Player Canvas */}
        <div className="rounded-2xl overflow-hidden bg-black border border-slate-800 [html:not(.dark)_&]:border-slate-300 shadow-2xl mb-6">
          <div
            ref={playerContainerRef}
            className="relative w-full aspect-video min-h-[280px] sm:min-h-[460px] max-h-[78vh] bg-black flex items-center justify-center group select-none overflow-hidden"
          >
            {embedSrc ? (
              <iframe
                src={embedSrc}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                title={displayTitle}
              />
            ) : (
              <>
                <video
                  ref={videoRef}
                  src={drama.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'}
                  poster={drama.backdrop || currentPoster}
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={() => {
                    setIsPlaying(false);
                    onShowToast('Video Selesai', `"${displayTitle}" telah selesai diputar!`, 'success');
                  }}
                  className="w-full h-full object-contain"
                  playsInline
                />

                {!isPlaying && (
                  <button
                    onClick={togglePlay}
                    className="absolute inset-0 m-auto w-20 h-20 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-2xl hover:scale-110 transition-transform duration-200"
                  >
                    <Play className="w-8 h-8 fill-white ml-1" />
                  </button>
                )}

                {/* Custom Overlay Controls */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-3 sm:p-4 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
                  <div className="flex items-center gap-2 mb-2">
                    <input
                      type="range"
                      min={0}
                      max={duration || 100}
                      step={0.1}
                      value={currentTime}
                      onChange={handleSeek}
                      className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-rose-500"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-white">
                    <div className="flex items-center gap-3">
                      <button onClick={togglePlay} className="hover:text-rose-400 transition-colors">
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white" />}
                      </button>

                      <div className="flex items-center gap-1">
                        <button onClick={toggleMute} className="hover:text-rose-400 transition-colors">
                          {isMuted || volume === 0 ? (
                            <VolumeX className="w-5 h-5" />
                          ) : (
                            <Volume2 className="w-5 h-5" />
                          )}
                        </button>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={isMuted ? 0 : volume}
                          onChange={handleVolumeChange}
                          className="w-16 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-rose-500 hidden sm:block"
                        />
                      </div>

                      <span className="text-[11px] text-slate-300 font-mono">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-300 text-[10px] font-bold border border-rose-500/40">
                        {quality}
                      </span>

                      {/* Settings dropdown */}
                      <div className="relative">
                        <button
                          onClick={() => setShowSettings((prev) => !prev)}
                          className="p-1 hover:text-rose-400 transition-colors"
                          title="Pengaturan"
                        >
                          <SettingsIcon className="w-4 h-4" />
                        </button>

                        {showSettings && (
                          <div className="absolute right-0 bottom-8 w-48 rounded-xl bg-slate-900 border border-slate-700 p-2 shadow-2xl z-30 space-y-2 text-xs">
                            <div>
                              <p className="text-[10px] font-bold uppercase text-slate-400 px-2 py-1">
                                Kualitas
                              </p>
                              {(['1080p', '720p', '480p'] as const).map((q) => (
                                <button
                                  key={q}
                                  onClick={() => handleQualityChange(q)}
                                  className={`w-full text-left px-2 py-1 rounded text-xs flex justify-between items-center ${
                                    quality === q ? 'bg-rose-600 text-white font-bold' : 'hover:bg-slate-800'
                                  }`}
                                >
                                  <span>{q} Ultra</span>
                                  {quality === q && <Check className="w-3.5 h-3.5" />}
                                </button>
                              ))}
                            </div>
                            <div className="pt-1 border-t border-slate-800">
                              <p className="text-[10px] font-bold uppercase text-slate-400 px-2 py-1">
                                Kecepatan
                              </p>
                              {[0.75, 1, 1.25, 1.5, 2].map((s) => (
                                <button
                                  key={s}
                                  onClick={() => handleSpeedChange(s)}
                                  className={`w-full text-left px-2 py-1 rounded text-xs flex justify-between items-center ${
                                    playbackSpeed === s ? 'bg-rose-600 text-white font-bold' : 'hover:bg-slate-800'
                                  }`}
                                >
                                  <span>{s}x</span>
                                  {playbackSpeed === s && <Check className="w-3.5 h-3.5" />}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <button onClick={handleFullscreen} className="hover:text-rose-400 transition-colors">
                        <Maximize className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Details & Synopsis Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Main 2 Cols */}
          <div className="lg:col-span-2 space-y-6">
            {/* Action Buttons Bar */}
            <div className="p-3 sm:p-4 rounded-2xl bg-slate-900/75 [html:not(.dark)_&]:bg-white border border-slate-800/90 [html:not(.dark)_&]:border-slate-200 shadow-md">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                <button
                  onClick={() => {
                    togglePlay();
                    triggerSmartlink(directLinkUrl);
                  }}
                  className="w-full justify-center px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-rose-950/40 transition-all hover:-translate-y-0.5"
                >
                  <Play className="w-4 h-4 fill-white shrink-0" />
                  <span className="truncate">{isPlaying ? 'Jeda Video' : 'Lanjutkan Putar'}</span>
                </button>

                <button
                  onClick={() => onToggleBookmark(drama)}
                  className={`w-full justify-center px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-all hover:-translate-y-0.5 ${
                    isBookmarked
                      ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-400'
                      : 'bg-slate-800/80 [html:not(.dark)_&]:bg-slate-100 border-slate-700 [html:not(.dark)_&]:border-slate-300 text-slate-200 [html:not(.dark)_&]:text-slate-800 hover:border-rose-500'
                  }`}
                >
                  {isBookmarked ? <Check className="w-4 h-4 shrink-0" /> : <Bookmark className="w-4 h-4 shrink-0" />}
                  <span className="truncate">{isBookmarked ? 'Di Daftar Saya' : '+ Daftar Saya'}</span>
                </button>

                <button
                  onClick={handleShare}
                  className="w-full justify-center px-4 py-2.5 rounded-xl bg-slate-800/80 [html:not(.dark)_&]:bg-slate-100 border border-slate-700 [html:not(.dark)_&]:border-slate-300 text-slate-200 [html:not(.dark)_&]:text-slate-800 hover:border-slate-500 text-xs font-semibold flex items-center gap-1.5 transition-all hover:-translate-y-0.5"
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span className="truncate">Bagikan</span>
                </button>

                <button
                  onClick={() => {
                    onShowToast('Download Dimulai', `Mengunduh "${displayTitle}" resolusi 1080p Full HD`, 'info');
                  }}
                  className="w-full justify-center px-4 py-2.5 rounded-xl bg-slate-800/80 [html:not(.dark)_&]:bg-slate-100 border border-slate-700 [html:not(.dark)_&]:border-slate-300 text-slate-200 [html:not(.dark)_&]:text-slate-800 hover:border-slate-500 text-xs font-semibold flex items-center gap-1.5 transition-all hover:-translate-y-0.5"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span className="truncate">Unduh</span>
                </button>
              </div>
            </div>

            {/* Title */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white [html:not(.dark)_&]:text-slate-900">
                  {displayTitle}
                </h1>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{drama.rating} / 10</span>
                </div>
              </div>

              {drama.originalTitle && (
                <p className="text-xs text-slate-400 [html:not(.dark)_&]:text-slate-500 mt-1">
                  Judul Asli: {drama.originalTitle}
                </p>
              )}
            </div>

            {/* Synopsis Section */}
            {(drama.synopsis || drama.director || drama.cast.length > 0) && (
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/60 [html:not(.dark)_&]:bg-white border border-slate-800 [html:not(.dark)_&]:border-slate-200 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-500 mb-2">
                  Sinopsis & Detail Cerita
                </h3>
                {drama.synopsis && (
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-300 [html:not(.dark)_&]:text-slate-700">
                    {drama.synopsis}
                  </p>
                )}
                {(drama.director || drama.cast.length > 0) && (
                  <div className="mt-4 pt-3 border-t border-slate-800/60 [html:not(.dark)_&]:border-slate-200 flex flex-wrap gap-y-2 gap-x-6 text-xs text-slate-400">
                    {drama.director && (
                      <div>
                        <span className="font-bold text-slate-300 [html:not(.dark)_&]:text-slate-700">
                          Sutradara:
                        </span>{' '}
                        {drama.director}
                      </div>
                    )}
                    {drama.cast.length > 0 && (
                      <div>
                        <span className="font-bold text-slate-300 [html:not(.dark)_&]:text-slate-700">
                          Pemeran:
                        </span>{' '}
                        {drama.cast.join(', ')}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar: Tips & Optional Native Banner (hanya tampil jika diisi) */}
          <div className="space-y-5">
            <NativeBannerAd id="watch-sidebar-native-1" script={nativeBannerScript} />

            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 [html:not(.dark)_&]:text-amber-800 [html:not(.dark)_&]:bg-amber-50 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <p>
                Gunakan mode layar penuh (fullscreen) untuk pengalaman menonton bioskop tanpa gangguan. Jika video buffering, silakan ganti server.
              </p>
            </div>
          </div>
        </div>

        {/* Optional Native Banner di bagian bawah halaman nonton (kosong jika belum diatur) */}
        <NativeBannerAd id="banner-watch-bottom" script={nativeBannerScript} />

        {/* Related / Recommended Dramas Section */}
        {relatedDramas.length > 0 && (
          <section className="mt-8 pt-6 border-t border-slate-800/80 [html:not(.dark)_&]:border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-rose-500" />
                <h3 className="text-base font-bold text-white [html:not(.dark)_&]:text-slate-900">
                  Rekomendasi Drama Serupa
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
              {relatedDramas.map((rel) => (
                <a
                  key={rel.id}
                  href={`/?watch=${encodeURIComponent(rel.id)}`}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectDrama(rel);
                    }
                    triggerSmartlink(directLinkUrl);
                  }}
                  className="group flex flex-col cursor-pointer transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className="relative w-full aspect-[2/3] rounded-xl overflow-hidden bg-slate-800 shadow-md border border-slate-800 group-hover:border-rose-500/50">
                    <img
                      src={rel.poster}
                      alt={rel.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] text-white">
                      <span className="bg-rose-600 px-1.5 py-0.5 rounded font-bold">
                        ★ {rel.rating}
                      </span>
                      <span className="bg-black/60 px-1.5 py-0.5 rounded backdrop-blur-sm">
                        {rel.year}
                      </span>
                    </div>
                  </div>
                  <h4 className="text-xs font-bold text-slate-200 [html:not(.dark)_&]:text-slate-800 mt-2 truncate group-hover:text-rose-500 transition-colors">
                    {rel.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 truncate">
                    {rel.genres.slice(0, 2).join(', ')}
                  </p>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
