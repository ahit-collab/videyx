import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  deviceType?: 'desktop' | 'mobile';
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems: _totalItems,
  itemsPerPage: _itemsPerPage,
  onPageChange,
  deviceType = 'desktop',
}) => {
  if (totalPages <= 1) return null;

  // Generate pagination items with intelligent ellipsis
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = deviceType === 'mobile' ? 5 : 7;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first pages 1, 2, 3...
      if (currentPage <= 4) {
        // e.g. 1, 2, 3, 4, 5, 6, ..., totalPages
        const initialCount = Math.min(6, totalPages - 1);
        for (let i = 1; i <= initialCount; i++) {
          pages.push(i);
        }
        if (initialCount < totalPages - 1) {
          pages.push('...');
        }
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        // e.g. 1, ..., totalPages - 5, ..., totalPages
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // in between: 1, ..., cur-1, cur, cur+1, ..., totalPages
        pages.push(1);
        pages.push('...');
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  const pageNumbers = getPageNumbers();

  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
    }
  };

  return (
    <div className="mt-8 mb-6 flex flex-col items-center gap-3">
      {/* Main Pagination Bar */}
      <nav
        aria-label="Navigasi Halaman"
        className="flex items-center justify-center flex-wrap gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-2xl bg-slate-900/90 [html:not(.dark)_&]:bg-white border border-slate-800 [html:not(.dark)_&]:border-slate-300 shadow-xl"
      >
        {/* First Page Button */}
        <button
          onClick={() => handlePageClick(1)}
          disabled={currentPage === 1}
          aria-label="Halaman Pertama"
          title="Halaman Pertama"
          className="p-2 sm:px-2.5 sm:py-2 rounded-xl text-xs font-semibold text-slate-400 [html:not(.dark)_&]:text-slate-600 hover:text-white [html:not(.dark)_&]:hover:text-slate-900 hover:bg-slate-800 [html:not(.dark)_&]:hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center gap-1"
        >
          <ChevronsLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Pertama</span>
        </button>

        {/* Previous Button */}
        <button
          onClick={() => handlePageClick(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Halaman Sebelumnya"
          title="Halaman Sebelumnya"
          className="p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold text-slate-400 [html:not(.dark)_&]:text-slate-600 hover:text-white [html:not(.dark)_&]:hover:text-slate-900 hover:bg-slate-800 [html:not(.dark)_&]:hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {/* Numbered Page Buttons: 1, 2, 3, 4, 5, 6... */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          {pageNumbers.map((page, index) => {
            if (page === '...') {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="px-2 py-1 text-xs text-slate-500 font-bold tracking-widest select-none"
                >
                  ...
                </span>
              );
            }

            const pageNum = page as number;
            const isActive = pageNum === currentPage;

            return (
              <button
                key={`page-${pageNum}`}
                onClick={() => handlePageClick(pageNum)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-w-[34px] h-[34px] sm:min-w-[38px] sm:h-[38px] px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center ${
                  isActive
                    ? 'bg-rose-600 text-white shadow-lg shadow-rose-950/50 scale-105 ring-2 ring-rose-500/40'
                    : 'text-slate-300 [html:not(.dark)_&]:text-slate-700 bg-slate-800/40 [html:not(.dark)_&]:bg-slate-100/80 hover:bg-slate-800 [html:not(.dark)_&]:hover:bg-slate-200 hover:text-white [html:not(.dark)_&]:hover:text-slate-900 border border-transparent hover:border-slate-700'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        <button
          onClick={() => handlePageClick(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Halaman Berikutnya"
          title="Halaman Berikutnya"
          className="p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold text-slate-400 [html:not(.dark)_&]:text-slate-600 hover:text-white [html:not(.dark)_&]:hover:text-slate-900 hover:bg-slate-800 [html:not(.dark)_&]:hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center gap-1"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Last Page Button */}
        <button
          onClick={() => handlePageClick(totalPages)}
          disabled={currentPage === totalPages}
          aria-label="Halaman Terakhir"
          title="Halaman Terakhir"
          className="p-2 sm:px-2.5 sm:py-2 rounded-xl text-xs font-semibold text-slate-400 [html:not(.dark)_&]:text-slate-600 hover:text-white [html:not(.dark)_&]:hover:text-slate-900 hover:bg-slate-800 [html:not(.dark)_&]:hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center gap-1"
        >
          <span className="hidden sm:inline">Akhir ({totalPages})</span>
          <ChevronsRight className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
};
