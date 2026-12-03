import React from 'react';
import { Home, Star, LayoutGrid, Menu as GenreIcon, Flame } from 'lucide-react';
import { NavTab } from '../types';

interface BottomNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onSelectTab }) => {
  const items: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'erotics', label: 'Erotics', icon: <Star className="w-5 h-5 text-rose-500" /> },
    { id: 'drama', label: 'Drama', icon: <LayoutGrid className="w-5 h-5" /> },
    { id: 'genre', label: 'Genre', icon: <GenreIcon className="w-5 h-5" /> },
    { id: 'hot', label: 'HOT', icon: <Flame className="w-5 h-5 text-orange-500 fill-orange-500/25" /> },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe">
      <nav
        aria-label="Mobile Bottom Navigation"
        className="mx-3 mb-2 rounded-2xl backdrop-blur-xl bg-[#111218]/95 dark:bg-[#111218]/95 [html:not(.dark)_&]:bg-white/95 border border-slate-800/80 [html:not(.dark)_&]:border-slate-200/80 shadow-2xl px-2 py-2 flex items-center justify-around"
      >
        {items.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all ${
                isActive
                  ? 'text-rose-500 font-bold scale-105'
                  : 'text-slate-400 [html:not(.dark)_&]:text-slate-500 hover:text-slate-200 [html:not(.dark)_&]:hover:text-slate-900 font-medium'
              }`}
            >
              <div
                className={`p-1 rounded-xl transition-all ${
                  isActive ? 'bg-rose-500/15 text-rose-500' : ''
                }`}
              >
                {item.icon}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
