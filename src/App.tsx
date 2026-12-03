/**
 * DRAMAKU - Platform Streaming Film & Drama Profesional
 * Terinspirasi dari layout desain DRAMAKU (Netflix/Prime Video clone)
 * Zero-Config, responsif dengan mode Night & Light, pemutar modal interaktif,
 * live filter pencarian, dan integrasi monetisasi/iklan ganda.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Plus,
  Check,
  Star,
  Sparkles,
  Flame,
  Film,
  TrendingUp,
  Clock,
  Heart,
  Search,
  Filter,
  SlidersHorizontal,
  ChevronDown,
  Info,
  Tv,
  ArrowRight,
  RefreshCw,
  Monitor,
  Smartphone,
  LayoutGrid,
} from 'lucide-react';
import { Drama, NavTab, ToastMessage } from './types';
import {
  MovieEntry,
  loadCustomDramas,
  saveCustomDramas,
  mergeAllDramas,
} from './data/dramas';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { DramaCard } from './components/DramaCard';
import { VideoModal } from './components/VideoModal';
import { NativeBannerAd } from './components/AdBanners';
import { ToastContainer } from './components/Toast';
import { AdConfigModal } from './components/AdConfigModal';
import { DramaManagerModal } from './components/DramaManagerModal';
import { Pagination } from './components/Pagination';
import { WatchPage } from './components/WatchPage';
import { AdConfig } from './config/ads';
import {
  loadAdConfig,
  saveAdConfig,
  triggerSmartlink,
  useInjectGlobalAdScripts,
  useSmartlinkProtection,
} from './utils/adManager';

const parseViewsToNumber = (viewsStr: string): number => {
  const clean = String(viewsStr ?? '').replace(/,/g, '').trim().toUpperCase();
  if (clean.endsWith('M')) {
    return parseFloat(clean.replace('M', '')) * 1_000_000;
  }
  if (clean.endsWith('K')) {
    return parseFloat(clean.replace('K', '')) * 1_000;
  }
  const n = parseFloat(clean);
  return isNaN(n) ? 0 : n;
};

export default function App() {
  // Navigation & Category State
  const [currentTab, setCurrentTab] = useState<NavTab>('home');
  const [selectedGenre, setSelectedGenre] = useState<string>('Semua Genre');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected drama for interactive Video Player Modal
  const [selectedDrama, setSelectedDrama] = useState<Drama | null>(null);
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState<boolean>(false);

  // Check if current URL is dedicated watch page (?watch=ID or ?drama=ID)
  const [watchDramaId, setWatchDramaId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('watch') || params.get('drama') || params.get('id');
  });

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      setWatchDramaId(params.get('watch') || params.get('drama') || params.get('id'));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Custom dramas added via DramaManagerModal (persisted in localStorage)
  const [customDramas, setCustomDramas] = useState<MovieEntry[]>(() => loadCustomDramas());
  const [isDramaManagerOpen, setIsDramaManagerOpen] = useState<boolean>(false);

  const allDramas = useMemo(() => mergeAllDramas(customDramas), [customDramas]);

  useEffect(() => {
    saveCustomDramas(customDramas);
  }, [customDramas]);

  // Drama currently viewed in watch page
  const currentWatchDrama = useMemo(() => {
    if (!watchDramaId) return null;
    return allDramas.find((d) => d.id === watchDramaId) || null;
  }, [watchDramaId, allDramas]);

  // Theme state: dark (#0b0b0e) vs light (#f8fafc)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('dramaku_theme');
    return saved !== null ? saved === 'dark' : true;
  });

  // User bookmarked list (My List)
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('dramaku_bookmarks');
      return saved ? JSON.parse(saved) : ['suami-tiga-tuan-putri', 'cinta-dalam-diam'];
    } catch {
      return ['suami-tiga-tuan-putri'];
    }
  });

  // Monetization & Ad Configuration (Smartlink utama; slot lain kosong sampai diisi)
  const [adConfig, setAdConfig] = useState<AdConfig>(() => loadAdConfig());
  const [isAdConfigOpen, setIsAdConfigOpen] = useState<boolean>(false);

  // Suntikkan Popunder / Social Bar / Smartlink <script> hanya jika tidak kosong
  useInjectGlobalAdScripts(adConfig);

  // Arahkan klik kanan, Inspect Element (F12 / Ctrl+Shift+I/J/C), dan Ctrl+U ke Smartlink
  useSmartlinkProtection(adConfig.smartlink, isAdConfigOpen || isDramaManagerOpen);

  // Responsive & Layout State:
  // - Desktop: 5 baris x 5 kolom = 25 items per halaman
  // - Hand Phone: 5 baris x 2 kolom = 10 items per halaman
  const [windowWidth, setWindowWidth] = useState<number>(() => {
    return typeof window !== 'undefined' ? window.innerWidth : 1200;
  });
  const [layoutMode, setLayoutMode] = useState<'auto' | 'desktop' | 'mobile'>('auto');

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isDesktopLayout =
    layoutMode === 'desktop' ? true : layoutMode === 'mobile' ? false : windowWidth >= 1024;

  const itemsPerPage = isDesktopLayout ? 25 : 10;
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Interactive Toast messages
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' = 'info'
  ) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, title, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync theme with HTML root class
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      document.body.style.backgroundColor = '#0b0b0e';
    } else {
      root.classList.remove('dark');
      document.body.style.backgroundColor = '#f8fafc';
    }
    localStorage.setItem('dramaku_theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  // Persist bookmarks
  useEffect(() => {
    localStorage.setItem('dramaku_bookmarks', JSON.stringify(bookmarkedIds));
  }, [bookmarkedIds]);

  // Reset page to 1 when filters or layout change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, currentTab, selectedGenre, layoutMode]);

  // Save Ad Config (Smartlink + optional Native Banner, Popunder, Social Bar)
  const handleSaveAdConfig = (nextConfig: AdConfig) => {
    setAdConfig(nextConfig);
    saveAdConfig(nextConfig);
  };

  const handleSelectTab = (tab: NavTab) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (tab === 'hot') {
      addToast('HOT & Trending', 'Menampilkan drama trending dan penayangan terbanyak 🔥', 'info');
    }
  };

  const toggleBookmark = (drama: Drama, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBookmarkedIds((prev) => {
      const exists = prev.includes(drama.id);
      if (exists) {
        addToast('Daftar Saya', `"${drama.title}" dihapus dari daftar tontonan`, 'warning');
        return prev.filter((id) => id !== drama.id);
      } else {
        addToast('Daftar Saya', `"${drama.title}" ditambahkan ke daftar tontonan!`, 'success');
        return [...prev, drama.id];
      }
    });
  };

  // Navigasi ke halaman Watch di tab yang sama, dan memicu Smartlink jika aktif
  const handleOpenDrama = (drama: Drama) => {
    const watchUrl = `/?watch=${encodeURIComponent(drama.id)}`;
    window.history.pushState({}, '', watchUrl);
    setWatchDramaId(drama.id);
    const triggered = triggerSmartlink(adConfig.smartlink);
    if (triggered) {
      addToast('Halaman Nonton', `Memutar "${drama.title}"`, 'info');
    }
  };

  // Filtered Dramas based on Navigation Tab, Search Query, and Genre
  const filteredDramas = useMemo(() => {
    let list = [...allDramas];

    // 1. Search filter
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      return list.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          (d.originalTitle && d.originalTitle.toLowerCase().includes(q)) ||
          d.genres.some((g) => g.toLowerCase().includes(q)) ||
          d.cast.some((c) => c.toLowerCase().includes(q)) ||
          d.director.toLowerCase().includes(q)
      );
    }

    // 2. Navigation Tab filter
    if (currentTab === 'erotics') {
      list = list.filter((d) => d.ageRating === '18+' || d.genres.some((g) => ['Romance', 'Thriller', 'Dewasa', 'Erotics', 'Melodrama'].includes(g)));
    } else if (currentTab === 'hot') {
      // Menyaring drama dan film berstatus trending serta judul terpopuler dengan penayangan terbanyak
      list = list.filter(
        (d) => d.isTrending || parseViewsToNumber(d.views) >= 1_500_000 || d.rating >= 9.2
      );
      list.sort((a, b) => {
        // Prioritas 1: Drama berstatus trending di urutan terdepan
        if (a.isTrending && !b.isTrending) return -1;
        if (!a.isTrending && b.isTrending) return 1;
        // Prioritas 2: Penayangan terbanyak (views descending)
        const viewsDiff = parseViewsToNumber(b.views) - parseViewsToNumber(a.views);
        if (viewsDiff !== 0) return viewsDiff;
        // Prioritas 3: Rating tertinggi
        return b.rating - a.rating;
      });
    } else if (currentTab === 'china') {
      list = list.filter((d) => d.country?.toLowerCase() === 'china');
    } else if (currentTab === 'featured') {
      list = list.filter((d) => d.featured || d.rating >= 9.5);
    } else if (currentTab === 'terbaru') {
      list = list.filter((d) => d.isNewRelease || d.year >= 2025);
    } else if (currentTab === 'mylist') {
      list = list.filter((d) => bookmarkedIds.includes(d.id));
    } else if (currentTab === 'drama') {
      // serial drama with episodes >= 12
      list = list.filter((d) => d.episodes >= 12);
    }

    // 3. Genre filter
    if (selectedGenre !== 'Semua Genre') {
      list = list.filter((d) => d.genres.includes(selectedGenre));
    }

    return list;
  }, [allDramas, currentTab, searchQuery, selectedGenre, bookmarkedIds]);

  // Total pages and safe current page
  const totalPages = Math.max(1, Math.ceil(filteredDramas.length / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const pagedDramas = filteredDramas.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    const elem = document.getElementById('main-content-section');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 350, behavior: 'smooth' });
    }
  };

  // Section title dynamically generated
  const sectionTitle = useMemo(() => {
    if (searchQuery) return `Hasil Pencarian: "${searchQuery}"`;
    switch (currentTab) {
      case 'erotics':
        return 'Koleksi Erotics (18+)';
      case 'hot':
        return 'HOT & Trending';
      case 'china':
        return 'Drama China (C-Drama)';
      case 'featured':
        return 'Featured & Populer';
      case 'drama':
        return 'Koleksi Serial Drama';
      case 'genre':
        return `Genre: ${selectedGenre}`;
      case 'terbaru':
        return 'New Release';
      case 'mylist':
        return 'Daftar Tontonan Saya';
      case 'home':
      default:
        return 'New Release';
    }
  }, [currentTab, searchQuery, selectedGenre]);

  // If opened directly as a Watch Page in a new tab (?watch=ID)
  if (currentWatchDrama) {
    return (
      <>
        {/* Toast Notification Container */}
        <ToastContainer toasts={toasts} onDismiss={removeToast} />

        <WatchPage
          drama={currentWatchDrama}
          onBackToHome={() => {
            window.history.pushState({}, '', window.location.pathname);
            setWatchDramaId(null);
            document.title = 'X-VIDEY - Streaming Film & Drama';
          }}
          isBookmarked={bookmarkedIds.includes(currentWatchDrama.id)}
          onToggleBookmark={toggleBookmark}
          directLinkUrl={adConfig.smartlink}
          nativeBannerScript={adConfig.nativeBanner}
          onShowToast={addToast}
          allDramas={allDramas}
          onSelectDrama={(newDrama) => {
            const newUrl = `/?watch=${encodeURIComponent(newDrama.id)}`;
            window.history.pushState({}, '', newUrl);
            setWatchDramaId(newDrama.id);
          }}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode((prev) => !prev)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300 bg-[#0b0b0e] text-slate-100 dark:bg-[#0b0b0e] dark:text-slate-100 [html:not(.dark)_&]:bg-[#f8fafc] [html:not(.dark)_&]:text-slate-900 pb-20 md:pb-10">
      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Top Navigation Bar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode((prev) => !prev)}
        onOpenDrama={handleOpenDrama}
        recentDramas={
          allDramas.some((d) => d.isNewRelease)
            ? allDramas.filter((d) => d.isNewRelease)
            : allDramas
        }
        myListCount={bookmarkedIds.length}
        onOpenAdConfig={() => setIsAdConfigOpen(true)}
        onOpenDramaManager={() => setIsDramaManagerOpen(true)}
        onShowToast={addToast}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        {/* MAIN SECTION HEADER (Strictly matched to reference image: e.g. "New Release" with "8 drama") */}
        <div id="main-content-section" className="scroll-mt-20 mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800/60 [html:not(.dark)_&]:border-slate-200">
            <div className="flex items-center gap-3">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white [html:not(.dark)_&]:text-slate-900">
                {sectionTitle}
              </h2>
              {currentTab === 'hot' && !searchQuery && (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-gradient-to-r from-orange-500/20 to-rose-500/20 text-orange-400 font-bold border border-orange-500/30 flex items-center gap-1 shadow-sm">
                  🔥 Trending & Penayangan Terbanyak
                </span>
              )}
              {searchQuery && (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 font-semibold border border-rose-500/30">
                  Live Filter
                </span>
              )}
            </div>

            <div className="flex items-center flex-wrap gap-2.5 sm:gap-4 text-xs">
              {/* Layout Mode Indicator & Switcher */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900/80 [html:not(.dark)_&]:bg-slate-200/80 border border-slate-800 [html:not(.dark)_&]:border-slate-300 text-slate-400">
                <button
                  onClick={() => setLayoutMode('auto')}
                  title="Deteksi Otomatis Ukuran Layar"
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1 ${
                    layoutMode === 'auto'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'hover:text-white [html:not(.dark)_&]:hover:text-slate-900'
                  }`}
                >
                  <LayoutGrid className="w-3 h-3" />
                  <span>Auto</span>
                </button>
                <button
                  onClick={() => setLayoutMode('desktop')}
                  title="Tampilan Desktop: 5 Baris x 5 Kolom (25 Drama/Hal)"
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1 ${
                    layoutMode === 'desktop'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'hover:text-white [html:not(.dark)_&]:hover:text-slate-900'
                  }`}
                >
                  <Monitor className="w-3 h-3" />
                  <span>Desktop (5x5)</span>
                </button>
                <button
                  onClick={() => setLayoutMode('mobile')}
                  title="Tampilan Mobile: 5 Baris x 2 Kolom (10 Drama/Hal)"
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1 ${
                    layoutMode === 'mobile'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'hover:text-white [html:not(.dark)_&]:hover:text-slate-900'
                  }`}
                >
                  <Smartphone className="w-3 h-3" />
                  <span>Mobile (2x5)</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Slot Opsional Native Banner di bawah New Release (kosong / tersembunyi jika belum diisi) */}
        <NativeBannerAd id="banner-under-new-release" script={adConfig.nativeBanner} />

        {/* DRAMA GRID:
            - Tampilan Desktop: 5 baris dan 5 kolom (25 drama per tampilan halaman)
            - Tampilan Hand Phone: 5 baris dan 2 kolom (10 drama per tampilan halaman)
        */}
        {pagedDramas.length > 0 ? (
          <div
            className={`grid gap-3.5 sm:gap-4 lg:gap-5 ${
              isDesktopLayout ? 'grid-cols-5' : 'grid-cols-2'
            }`}
          >
            {pagedDramas.map((drama) => (
              <DramaCard
                key={drama.id}
                drama={drama}
                onOpenDrama={handleOpenDrama}
                isBookmarked={bookmarkedIds.includes(drama.id)}
                onToggleBookmark={toggleBookmark}
                directLinkUrl={adConfig.smartlink}
              />
            ))}
          </div>
        ) : (
          /* Empty Search or Bookmark State */
          <div className="py-16 text-center rounded-2xl bg-slate-900/40 [html:not(.dark)_&]:bg-slate-100/70 border border-slate-800/80 [html:not(.dark)_&]:border-slate-200 p-8">
            <Film className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-200 [html:not(.dark)_&]:text-slate-800">
              Tidak ada drama yang sesuai
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              Coba gunakan kata kunci pencarian lain, pilih genre berbeda, atau tambahkan film ke Daftar Saya.
            </p>
            <div className="flex justify-center gap-3 mt-4">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGenre('Semua Genre');
                  setCurrentTab('home');
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all"
              >
                Lihat Semua Drama
              </button>
            </div>
          </div>
        )}

        {/* SISTEM HALAMAN: Lanjut halaman berikutnya 1, 2, 3, 4, 5, 6... dan seterusnya */}
        <Pagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          totalItems={filteredDramas.length}
          itemsPerPage={itemsPerPage}
          onPageChange={handlePageChange}
          deviceType={isDesktopLayout ? 'desktop' : 'mobile'}
        />

        {/* Slot Opsional Native Banner Bawah (kosong / tersembunyi jika belum diisi) */}
        <NativeBannerAd id="banner-bottom-slot" script={adConfig.nativeBanner} className="mt-10" />
      </main>

      {/* Footer Section */}
      <footer className="mt-12 border-t border-slate-800/80 [html:not(.dark)_&]:border-slate-200/80 bg-[#09090c] [html:not(.dark)_&]:bg-slate-50 py-8 px-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-white [html:not(.dark)_&]:text-slate-900 tracking-wider">
              X-VIDE<span className="text-rose-500">Y</span>
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-[11px] text-slate-500">
              © 2025 X-VIDEY Streaming Network. Hak Cipta Dilindungi.
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <a
              href="#dmca"
              onClick={(e) => {
                e.preventDefault();
                addToast('DMCA & Disclaimer', 'Semua video diambil dari layanan video pihak ketiga', 'info');
              }}
              className="hover:text-white [html:not(.dark)_&]:hover:text-slate-900"
            >
              DMCA
            </a>
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                addToast('Privasi', 'Kebijakan privasi terlindungi dengan enkripsi', 'info');
              }}
              className="hover:text-white [html:not(.dark)_&]:hover:text-slate-900"
            >
              Privasi
            </a>
            <a
              href="#syarat"
              onClick={(e) => {
                e.preventDefault();
                addToast('Syarat Layanan', 'Ketentuan penggunaan platform streaming DRAMAKU', 'info');
              }}
              className="hover:text-white [html:not(.dark)_&]:hover:text-slate-900"
            >
              Syarat & Ketentuan
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (Home, Featured, Drama, Genre, Terbaru) */}
      <BottomNav currentTab={currentTab} onSelectTab={handleSelectTab} />

      {/* Centered Video Player Modal */}
      <VideoModal
        drama={selectedDrama}
        isOpen={isPlayerModalOpen}
        onClose={() => setIsPlayerModalOpen(false)}
        isBookmarked={selectedDrama ? bookmarkedIds.includes(selectedDrama.id) : false}
        onToggleBookmark={(d) => toggleBookmark(d)}
        directLinkUrl={adConfig.smartlink}
        nativeBannerScript={adConfig.nativeBanner}
        onShowToast={addToast}
      />

      {/* Monetization & Advertising Script Configuration Drawer/Modal */}
      <AdConfigModal
        isOpen={isAdConfigOpen}
        onClose={() => setIsAdConfigOpen(false)}
        adConfig={adConfig}
        onSaveAdConfig={handleSaveAdConfig}
        onShowToast={addToast}
      />

      {/* Automatic Drama List Manager Modal */}
      <DramaManagerModal
        isOpen={isDramaManagerOpen}
        onClose={() => setIsDramaManagerOpen(false)}
        customDramas={customDramas}
        onAddDramas={(entries) => setCustomDramas((prev) => [...prev, ...entries])}
        onRemoveCustomDrama={(idx) =>
          setCustomDramas((prev) => prev.filter((_, i) => i !== idx))
        }
        onClearCustomDramas={() => {
          setCustomDramas([]);
          addToast('Daftar Tambahan Dihapus', 'Kembali ke daftar film bawaan file dramas.ts.', 'info');
        }}
        onShowToast={addToast}
      />
    </div>
  );
}
