import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  RotateCcw,
  RotateCw,
  Share2,
  Bookmark,
  Check,
  Download,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Tv,
  Film,
  Sparkles,
  Layers,
  Settings as SettingsIcon,
} from 'lucide-react';
import { Drama } from '../types';
import { SquareBannerAd } from './AdBanners';
import { resolveVideoMetadata } from '../utils/videoMeta';
import { triggerSmartlink } from '../utils/adManager';

interface VideoModalProps {
  drama: Drama | null;
  isOpen: boolean;
  onClose: () => void;
  isBookmarked: boolean;
  onToggleBookmark: (drama: Drama) => void;
  directLinkUrl?: string;
  nativeBannerScript?: string;
  onShowToast: (title: string, message: string, type?: 'info' | 'success' | 'warning') => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  drama,
  isOpen,
  onClose,
  isBookmarked,
  onToggleBookmark,
  directLinkUrl,
  nativeBannerScript = '',
  onShowToast,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(180); // sample trailer duration
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [activeEpisode, setActiveEpisode] = useState(1);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [quality, setQuality] = useState<'1080p' | '720p' | '480p'>('1080p');
  const [showSettings, setShowSettings] = useState(false);
  const [displayTitle, setDisplayTitle] = useState<string>(drama?.title || '');
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (drama) {
      setDisplayTitle(drama.title);
      if (drama.embedUrl) {
        resolveVideoMetadata(drama.embedUrl).then((meta) => {
          if (meta?.title) {
            setDisplayTitle(meta.title);
          }
        });
      }
    }
  }, [drama]);

  const embedSrc = useMemo(() => {
    if (!drama) return null;
    const raw = drama.embedUrl || drama.videoUrl;
    if (!raw) return null;
    const match = raw.match(/src=["']([^"']+)["']/i);
    if (match && match[1]) return match[1];
    if (raw.startsWith('http://') || raw.startsWith('https://')) {
      return raw;
    }
    return null;
  }, [drama]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setIsPlaying(true);
      setActiveEpisode(1);
      setCurrentTime(0);
    } else {
      document.body.style.overflow = '';
      setIsPlaying(false);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, drama]);

  if (!isOpen || !drama) return null;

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
    const shareUrl = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      onShowToast('Tautan Disalin', `Tautan nonton ${drama.title} berhasil disalin!`, 'success');
    }
  };

  const handleSelectEpisode = (epNum: number) => {
    setActiveEpisode(epNum);
    setCurrentTime(0);
    setIsPlaying(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
    // Trigger Smartlink if configured
    triggerSmartlink(directLinkUrl);
    onShowToast('Episode Diputar', `Memutar Episode ${epNum} - "${drama.title}"`, 'info');
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Generate episode numbers list
  const episodeCount = Math.min(drama.episodes, 65);
  const episodeList = Array.from({ length: episodeCount }, (_, i) => i + 1);

  return (
    <div
      id="video-player-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl rounded-2xl bg-[#101016] [html:not(.dark)_&]:bg-white text-slate-100 [html:not(.dark)_&]:text-slate-900 border border-slate-800 [html:not(.dark)_&]:border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[95vh] flex flex-col">
        {/* Header bar with close button and Open in New Tab button */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 [html:not(.dark)_&]:border-slate-200 bg-[#0c0c11] [html:not(.dark)_&]:bg-slate-50">
          <div className="flex items-center min-w-0 pr-3 gap-2">
            <h2 className="text-sm sm:text-base font-bold truncate text-slate-100 [html:not(.dark)_&]:text-slate-900">
              {displayTitle}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`/?watch=${encodeURIComponent(drama.id)}`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-sm"
              title="Buka Halaman Nonton Penuh"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Halaman Penuh</span>
            </a>
            <button
              onClick={onClose}
              title="Tutup Modal"
              className="p-1.5 rounded-lg bg-slate-800/80 [html:not(.dark)_&]:bg-slate-200 hover:bg-rose-600 hover:text-white transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Container */}
        <div className="overflow-y-auto flex-1">
          {/* Main Video Player Canvas */}
          <div
            ref={playerContainerRef}
            className="relative w-full aspect-video min-h-[300px] sm:min-h-[440px] max-h-[75vh] bg-black flex items-center justify-center group select-none overflow-hidden"
          >
            {embedSrc ? (
              <iframe
                src={embedSrc}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                title={displayTitle}
              />
            ) : (
              <>
                {/* Real HTML5 Video element */}
                <video
                  ref={videoRef}
                  src={drama.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'}
                  poster={drama.backdrop || drama.poster}
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={() => {
                    setIsPlaying(false);
                    onShowToast('Episode Selesai', `Episode ${activeEpisode} telah selesai diputar!`, 'success');
                  }}
                  className="w-full h-full object-contain"
                  playsInline
                />

                {/* Big center play icon if paused */}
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
                  {/* Scrub bar */}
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
                          title="Pengaturan Pemutaran"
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

          {/* Details & Actions Grid */}
          <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Details, Episode List, Synopsis */}
            <div className="lg:col-span-2 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-100 [html:not(.dark)_&]:text-slate-900">
                    {displayTitle}
                  </h1>
                  {drama.originalTitle && (
                    <p className="text-xs text-slate-400 [html:not(.dark)_&]:text-slate-500">
                      {drama.originalTitle}
                    </p>
                  )}
                </div>
              </div>

              {/* Badges & Meta row */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded bg-rose-600/20 text-rose-400 font-bold border border-rose-600/30">
                  {drama.year}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-800 [html:not(.dark)_&]:bg-slate-200 text-slate-300 [html:not(.dark)_&]:text-slate-700 font-semibold">
                  {drama.ageRating}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-800 [html:not(.dark)_&]:bg-slate-200 text-slate-300 [html:not(.dark)_&]:text-slate-700 font-semibold">
                  {drama.country}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-800 [html:not(.dark)_&]:bg-slate-200 text-slate-300 [html:not(.dark)_&]:text-slate-700 font-semibold">
                  {drama.episodes} Episode ({drama.status})
                </span>
                {drama.genres.map((g) => (
                  <span
                    key={g}
                    className="px-2 py-0.5 rounded-full bg-slate-800/80 [html:not(.dark)_&]:bg-slate-100 text-slate-300 [html:not(.dark)_&]:text-slate-700 text-[11px]"
                  >
                    {g}
                  </span>
                ))}
              </div>

              {/* Action Buttons: Watch, Add to List, Share, Download */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  onClick={() => {
                    togglePlay();
                    triggerSmartlink(directLinkUrl);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-rose-950/40 transition-all hover:scale-105"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>{isPlaying ? 'Jeda Episode' : 'Lanjutkan Nonton'}</span>
                </button>

                <button
                  onClick={() => onToggleBookmark(drama)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-all ${
                    isBookmarked
                      ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-400'
                      : 'bg-slate-800/80 [html:not(.dark)_&]:bg-slate-100 border-slate-700 [html:not(.dark)_&]:border-slate-300 text-slate-200 [html:not(.dark)_&]:text-slate-800 hover:border-rose-500'
                  }`}
                >
                  {isBookmarked ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  <span>{isBookmarked ? 'Di Daftar Saya' : '+ Daftar Saya'}</span>
                </button>

                <button
                  onClick={handleShare}
                  className="px-4 py-2.5 rounded-xl bg-slate-800/80 [html:not(.dark)_&]:bg-slate-100 border border-slate-700 [html:not(.dark)_&]:border-slate-300 text-slate-200 [html:not(.dark)_&]:text-slate-800 hover:border-slate-500 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Bagikan</span>
                </button>

                <button
                  onClick={() => {
                    onShowToast('Download Dimulai', `Mengunduh Episode ${activeEpisode} format 1080p`, 'info');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800/80 [html:not(.dark)_&]:bg-slate-100 border border-slate-700 [html:not(.dark)_&]:border-slate-300 text-slate-200 [html:not(.dark)_&]:text-slate-800 hover:border-slate-500 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh</span>
                </button>
              </div>

              {/* Synopsis Section */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 [html:not(.dark)_&]:bg-slate-50 border border-slate-800 [html:not(.dark)_&]:border-slate-200">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-1.5">
                  Sinopsis Cerita
                </h3>
                <p className="text-xs leading-relaxed text-slate-300 [html:not(.dark)_&]:text-slate-700">
                  {drama.synopsis}
                </p>
                <div className="mt-3 pt-2.5 border-t border-slate-800/60 [html:not(.dark)_&]:border-slate-200 flex flex-wrap gap-y-1 gap-x-4 text-[11px] text-slate-400">
                  <div>
                    <span className="font-semibold text-slate-300 [html:not(.dark)_&]:text-slate-600">
                      Sutradara:
                    </span>{' '}
                    {drama.director}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-300 [html:not(.dark)_&]:text-slate-600">
                      Pemeran:
                    </span>{' '}
                    {drama.cast.join(', ')}
                  </div>
                </div>
              </div>

              {/* Episode Selector Grid or Full Movie indicator */}
              {episodeCount > 1 ? (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <Tv className="w-4 h-4 text-rose-500" />
                      <h3 className="text-xs font-bold text-white [html:not(.dark)_&]:text-slate-900 uppercase tracking-wider">
                        Pilih Episode ({episodeCount} Episode Tersedia)
                      </h3>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      Klik episode untuk memutar
                    </span>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 max-h-48 overflow-y-auto p-1">
                    {episodeList.map((num) => {
                      const isActive = activeEpisode === num;
                      return (
                        <button
                          key={num}
                          onClick={() => handleSelectEpisode(num)}
                          className={`py-2 px-1 rounded-xl text-xs font-bold text-center transition-all ${
                            isActive
                              ? 'bg-rose-600 text-white shadow-lg shadow-rose-950/50 scale-105'
                              : 'bg-slate-800/80 [html:not(.dark)_&]:bg-slate-100 text-slate-300 [html:not(.dark)_&]:text-slate-700 hover:bg-slate-700 [html:not(.dark)_&]:hover:bg-slate-200'
                          }`}
                        >
                          Ep {num}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-900/60 [html:not(.dark)_&]:bg-slate-100 border border-slate-800 [html:not(.dark)_&]:border-slate-200 text-xs text-slate-300 [html:not(.dark)_&]:text-slate-700">
                  <Film className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>Format: <strong>Full Movie Lengkap</strong> (1 Bagian Penuh)</span>
                </div>
              )}
            </div>

            {/* Right Column: BANNER_KOTAK (300x250) + Server Selector */}
            <div className="space-y-4">
              {/* Server Stream Selector */}
              <div className="p-3 rounded-xl bg-slate-900/70 [html:not(.dark)_&]:bg-slate-50 border border-slate-800 [html:not(.dark)_&]:border-slate-200">
                <div className="flex items-center gap-2 mb-2">
                  <Layers className="w-4 h-4 text-rose-400" />
                  <span className="text-xs font-bold">Pilihan Server Streaming</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {['Server VIP 1 (Fast)', 'Server VIP 2 (HD)', 'Google Drive', 'Hydrax Ultra'].map(
                    (srv, idx) => (
                      <button
                        key={srv}
                        onClick={() =>
                          onShowToast('Server Dialihkan', `Beralih ke ${srv} stabil`, 'success')
                        }
                        className={`p-2 rounded-lg text-left text-[11px] font-semibold border transition-all ${
                          idx === 0
                            ? 'border-rose-500/50 bg-rose-500/10 text-rose-400'
                            : 'border-slate-800 [html:not(.dark)_&]:border-slate-200 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <div className="truncate">{srv}</div>
                        <span className="text-[9px] text-emerald-400">● 100% Online</span>
                      </button>
                    )
                  )}
                </div>
              </div>

              <SquareBannerAd slotNumber={1} customScript={nativeBannerScript} />

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <p>
                  Tips: Jika video buffering, silakan ganti server atau turunkan kualitas ke 720p pada ikon pengaturan di pemutar.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
