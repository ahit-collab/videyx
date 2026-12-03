import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Menu,
  X,
  Sun,
  Moon,
  Bell,
  Film,
  Sparkles,
  Heart,
  Sliders,
  Flame,
  CheckCircle2,
  Play,
  Link2,
  Plus
} from 'lucide-react';
import { NavTab, Drama } from '../types';

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onOpenDrama: (drama: Drama) => void;
  recentDramas: Drama[];
  myListCount: number;
  onOpenAdConfig?: () => void;
  onOpenDramaManager?: () => void;
  onShowToast: (title: string, message: string, type?: 'info' | 'success' | 'warning') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  isDarkMode,
  onToggleTheme,
  onOpenDrama,
  recentDramas,
  myListCount,
  onOpenAdConfig,
  onOpenDramaManager,
  onShowToast,
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut '/' to trigger search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        setIsSearchOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 100);
      }
      if (e.key === 'Escape') {
        if (isSearchOpen && !searchQuery) {
          setIsSearchOpen(false);
        }
        setIsNotificationsOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, searchQuery]);

  // Handle mobile search open
  const handleToggleSearch = () => {
    setIsSearchOpen((prev) => !prev);
    if (!isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 150);
    }
  };

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Film className="w-4 h-4" /> },
    { id: 'erotics', label: 'Erotics', icon: <Flame className="w-4 h-4 text-rose-500" /> },
    { id: 'drama', label: 'Drama', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'genre', label: 'Genre', icon: <Sliders className="w-4 h-4" /> },
    { id: 'hot', label: 'HOT', icon: <Flame className="w-4 h-4 text-orange-500 fill-orange-500/25" /> },
    { id: 'mylist', label: `Daftar Saya (${myListCount})`, icon: <Heart className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl transition-colors duration-300 border-b bg-[#0b0b0e]/90 border-slate-800/80 text-white dark:bg-[#0b0b0e]/95 dark:border-slate-800/80 dark:text-white [html:not(.dark)_&]:bg-white/95 [html:not(.dark)_&]:border-slate-200/80 [html:not(.dark)_&]:text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo brand strictly matched to reference image */}
          <div className="flex items-center gap-8">
            <button
              onClick={() => {
                onSelectTab('home');
                onSearchChange('');
              }}
              className="flex items-center tracking-tight font-extrabold text-2xl group transition-transform hover:scale-105"
            >
              <span className="text-white [html:not(.dark)_&]:text-slate-900 font-black tracking-wider">
                X-VIDE
              </span>
              <span className="text-rose-500 font-black tracking-wider">
                Y
              </span>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectTab(item.id);
                      onSearchChange('');
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-rose-600 text-white shadow-md shadow-rose-900/40'
                        : 'text-slate-400 hover:text-white [html:not(.dark)_&]:text-slate-600 [html:not(.dark)_&]:hover:text-slate-900 hover:bg-slate-800/50 [html:not(.dark)_&]:hover:bg-slate-100'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Search Bar & Actions */}
          <div className="flex items-center gap-2 sm:gap-3 flex-1 justify-end">
            {/* Desktop/Tablet Live Search Input */}
            <div
              className={`relative transition-all duration-300 ${
                isSearchOpen
                  ? 'w-full max-w-md flex'
                  : 'hidden sm:flex sm:w-56 md:w-64'
              }`}
            >
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Cari drama, aktor, genre... (/)"
                  className="w-full pl-9 pr-8 py-1.5 text-xs rounded-full bg-slate-900/90 [html:not(.dark)_&]:bg-slate-100 border border-slate-700/60 [html:not(.dark)_&]:border-slate-300 text-white [html:not(.dark)_&]:text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => onSearchChange('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white [html:not(.dark)_&]:hover:text-slate-900 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Mobile Search Toggle Button (from screenshot) */}
            <button
              onClick={handleToggleSearch}
              title="Cari Drama"
              className="sm:hidden p-2 rounded-full text-slate-300 hover:text-white [html:not(.dark)_&]:text-slate-700 [html:not(.dark)_&]:hover:text-slate-900 hover:bg-slate-800/60 [html:not(.dark)_&]:hover:bg-slate-100 transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Auto Drama Manager Button */}
            {onOpenDramaManager && (
              <button
                id="drama-manager-btn"
                onClick={onOpenDramaManager}
                title="Tambah & Update Daftar Film Otomatis"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all border border-rose-500/40 bg-rose-600/15 hover:bg-rose-600 text-rose-400 hover:text-white"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden lg:inline text-[11px]">Film</span>
              </button>
            )}

            {/* Smartlink & Ad Settings Button */}
            {onOpenAdConfig && (
              <button
                id="ad-config-btn"
                onClick={onOpenAdConfig}
                title="Pengaturan Iklan Smartlink"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all border border-slate-800 [html:not(.dark)_&]:border-slate-200 bg-slate-900/80 [html:not(.dark)_&]:bg-slate-100 hover:border-rose-500/60 text-slate-300 [html:not(.dark)_&]:text-slate-700 hover:text-rose-400"
              >
                <Link2 className="w-3.5 h-3.5 text-rose-500" />
                <span className="hidden lg:inline text-[11px]">Smartlink</span>
              </button>
            )}

            {/* Night / Light Mode Toggle Button */}
            <button
              id="theme-toggle-btn"
              onClick={onToggleTheme}
              title={isDarkMode ? 'Beralih ke Light Mode' : 'Beralih ke Night Mode'}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold transition-all border border-slate-800 [html:not(.dark)_&]:border-slate-200 bg-slate-900/80 [html:not(.dark)_&]:bg-slate-100 hover:border-slate-700 text-slate-300 [html:not(.dark)_&]:text-slate-700"
            >
              {isDarkMode ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-rose-400" />
                  <span className="hidden lg:inline text-[11px]">Night</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span className="hidden lg:inline text-[11px]">Light</span>
                </>
              )}
            </button>

            {/* Notification Bell with interactive dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen((prev) => !prev)}
                title="Notifikasi Rilis Baru"
                className="relative p-2 rounded-full text-slate-300 hover:text-white [html:not(.dark)_&]:text-slate-700 [html:not(.dark)_&]:hover:text-slate-900 hover:bg-slate-800/60 [html:not(.dark)_&]:hover:bg-slate-100 transition-colors"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-[#0b0b0e] [html:not(.dark)_&]:ring-white" />
              </button>

              {/* Notification Popover Dropdown */}
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-slate-900 [html:not(.dark)_&]:bg-white border border-slate-800 [html:not(.dark)_&]:border-slate-200 shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 [html:not(.dark)_&]:border-slate-100">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-rose-500" />
                      <h4 className="text-xs font-bold text-white [html:not(.dark)_&]:text-slate-900">
                        Notifikasi Rilis Terbaru
                      </h4>
                    </div>
                    <span className="text-[10px] text-rose-400 font-semibold px-2 py-0.5 rounded-full bg-rose-500/10">
                      3 Baru
                    </span>
                  </div>

                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {recentDramas.slice(0, 3).map((drama) => (
                      <a
                        key={drama.id}
                        href={`/?watch=${encodeURIComponent(drama.id)}`}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                            e.preventDefault();
                          }
                          onOpenDrama(drama);
                          setIsNotificationsOpen(false);
                        }}
                        className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-800/70 [html:not(.dark)_&]:hover:bg-slate-100 cursor-pointer transition-colors no-underline"
                      >
                        <img
                          src={drama.poster}
                          alt={drama.title}
                          className="w-12 h-16 object-cover rounded-lg shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-white [html:not(.dark)_&]:text-slate-900 line-clamp-1">
                            Episode Baru: {drama.title}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                            Episode {drama.episodes} telah rilis dengan takarir Bahasa Indonesia!
                          </p>
                          <span className="text-[10px] text-rose-400 font-semibold mt-1 inline-block">
                            Baru saja rilis · Klik untuk tonton
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>

                  <div className="pt-2 mt-2 border-t border-slate-800 [html:not(.dark)_&]:border-slate-100 flex justify-between items-center text-[11px]">
                    <button
                      onClick={() => {
                        setIsNotificationsOpen(false);
                        onShowToast('Notifikasi', 'Semua notifikasi ditandai telah dibaca', 'success');
                      }}
                      className="text-slate-400 hover:text-white [html:not(.dark)_&]:hover:text-slate-900 font-medium"
                    >
                      Tandai Semua Dibaca
                    </button>
                    <button
                      onClick={() => {
                        setIsNotificationsOpen(false);
                        onSelectTab('terbaru');
                      }}
                      className="text-rose-500 hover:text-rose-400 font-semibold"
                    >
                      Lihat Semua
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Hamburger Button (reference image right corner) */}
            <button
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              title="Menu Navigasi"
              className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white [html:not(.dark)_&]:text-slate-700 [html:not(.dark)_&]:hover:text-slate-900 hover:bg-slate-800/60 [html:not(.dark)_&]:hover:bg-slate-100 transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Sliding Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 [html:not(.dark)_&]:border-slate-200 bg-[#0b0b0e]/95 [html:not(.dark)_&]:bg-white/95 px-4 pt-3 pb-6 animate-in slide-in-from-top-4 duration-200">
          <div className="space-y-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  setIsMobileMenuOpen(false);
                  onSearchChange('');
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                  currentTab === item.id
                    ? 'bg-rose-600 text-white shadow-md'
                    : 'text-slate-300 [html:not(.dark)_&]:text-slate-700 hover:bg-slate-800/60 [html:not(.dark)_&]:hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                {item.id === 'hot' && (
                  <span className="text-[10px] bg-orange-500/20 text-orange-400 font-bold px-1.5 py-0.5 rounded border border-orange-500/30">
                    🔥 Trending
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 [html:not(.dark)_&]:border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <div className="flex flex-wrap items-center gap-2">
              {onOpenDramaManager && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenDramaManager();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600/15 text-rose-400 font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Film</span>
                </button>
              )}
              {onOpenAdConfig && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAdConfig();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 [html:not(.dark)_&]:bg-slate-100 text-rose-400 font-semibold"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Pengaturan Smartlink</span>
                </button>
              )}
            </div>
            <span>v2.5 Pro</span>
          </div>
        </div>
      )}
    </header>
  );
};
