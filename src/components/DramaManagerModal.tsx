import React, { useState, useMemo } from 'react';
import {
  X,
  Plus,
  Film,
  Check,
  Trash2,
  Copy,
  Code2,
  Sparkles,
} from 'lucide-react';
import {
  MovieEntry,
  parseRawDramaList,
  generateDramaEntriesSnippet,
  extractEmbedSrc,
} from '../data/dramas';

interface DramaManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  customDramas: MovieEntry[];
  onAddDramas: (entries: MovieEntry[]) => void;
  onRemoveCustomDrama: (indexFromOriginal: number) => void;
  onClearCustomDramas: () => void;
  onShowToast: (title: string, message: string, type?: 'info' | 'success' | 'warning') => void;
}

export const DramaManagerModal: React.FC<DramaManagerModalProps> = ({
  isOpen,
  onClose,
  customDramas,
  onAddDramas,
  onRemoveCustomDrama,
  onClearCustomDramas,
  onShowToast,
}) => {
  const [rawInput, setRawInput] = useState('');
  const [isCopiedCode, setIsCopiedCode] = useState(false);

  const parsedEntries = useMemo(() => parseRawDramaList(rawInput), [rawInput]);

  if (!isOpen) return null;

  const handleAdd = () => {
    if (parsedEntries.length === 0) {
      onShowToast(
        'Format Belum Sesuai',
        'Tempel data film dengan format judul :, link embed :, link poster :, atau tag <IFRAME>.',
        'warning'
      );
      return;
    }

    onAddDramas(parsedEntries);
    setRawInput('');
    onShowToast(
      'Film Ditambahkan',
      `${parsedEntries.length} film baru berhasil ditambahkan ke urutan paling atas!`,
      'success'
    );
  };

  const handleCopySnippet = async () => {
    const snippet = generateDramaEntriesSnippet(customDramas);
    if (!snippet) {
      onShowToast('Belum Ada Data', 'Tambahkan film terlebih dahulu sebelum menyalin.', 'warning');
      return;
    }
    try {
      await navigator.clipboard.writeText(snippet);
      setIsCopiedCode(true);
      setTimeout(() => setIsCopiedCode(false), 2500);
      onShowToast(
        'Teks Disalin',
        'Tempel ke dalam RAW_DRAMA_LIST di src/data/dramas.ts untuk disimpan permanen.',
        'success'
      );
    } catch {
      onShowToast('Gagal Menyalin', 'Silakan salin secara manual.', 'warning');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#111218] [html:not(.dark)_&]:bg-white text-slate-100 [html:not(.dark)_&]:text-slate-900 border border-slate-800 [html:not(.dark)_&]:border-slate-200 shadow-2xl p-5 sm:p-6 space-y-5 my-auto max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 [html:not(.dark)_&]:border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Tambah & Update Drama Otomatis</h2>
              <p className="text-xs text-slate-400">
                Cukup tempel teks daftar film — otomatis terbaca tanpa perlu mengedit kode
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 [html:not(.dark)_&]:bg-slate-100 hover:bg-slate-700 [html:not(.dark)_&]:hover:bg-slate-200 transition-colors"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auto Paste Area */}
        <div className="space-y-2.5 p-4 rounded-xl bg-slate-900/70 [html:not(.dark)_&]:bg-slate-50 border border-rose-500/30">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-bold text-rose-400 [html:not(.dark)_&]:text-rose-600 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Tempel Data Film (Bisa 1 atau Banyak Film Sekaligus)</span>
            </label>
            {rawInput.trim() !== '' && (
              <button
                type="button"
                onClick={() => setRawInput('')}
                className="text-[11px] text-slate-400 hover:text-rose-400 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>Bersihkan</span>
              </button>
            )}
          </div>

          <textarea
            rows={7}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder={`Contoh format yang langsung dikenali otomatis:\njudul : Skandal SPG Handphone Dipake Sama Gadun - Bokepi\nlink embed : https://morencius.com/embed/icdz9ge8td0l\nlink poster : https://pixibay.cc/icdz9ge8td0l_t.jpg\n<IFRAME SRC="https://morencius.com/embed/icdz9ge8td0l" FRAMEBORDER=0 MARGINWIDTH=0 MARGINHEIGHT=0 SCROLLING=NO WIDTH=640 HEIGHT=360 allowfullscreen></IFRAME>`}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0b0e] [html:not(.dark)_&]:bg-white border border-slate-700/80 [html:not(.dark)_&]:border-slate-300 font-mono text-xs text-slate-100 [html:not(.dark)_&]:text-slate-900 focus:outline-none focus:border-rose-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              {parsedEntries.length > 0 ? (
                <span className="text-emerald-400 [html:not(.dark)_&]:text-emerald-600 font-semibold">
                  ✓ Otomatis terdeteksi {parsedEntries.length} film (judul, poster & link embed siap masuk paling atas)
                </span>
              ) : (
                <span className="text-slate-400">
                  Mendukung format teks (`judul :`, `link embed :`, `link poster :`, `&lt;IFRAME&gt;`) maupun format JSON (`posterUrl`, `embedUrl`, `embedCode`).
                </span>
              )}
            </div>

            {/* Live Parsed Preview */}
            {parsedEntries.length > 0 && (
              <div className="pt-2 space-y-2 max-h-44 overflow-y-auto">
                {parsedEntries.map((item, idx) => {
                  const previewTitle = item.title || item.judul || 'Tanpa Judul';
                  const previewPoster = item.poster || item.linkPoster || item.posterUrl || '';
                  const previewEmbed =
                    extractEmbedSrc(item.embedUrl || item.linkEmbed || item.embedCode || item.videoUrl) ||
                    item.embedUrl ||
                    item.linkEmbed ||
                    '-';
                  return (
                    <div
                      key={`${previewTitle}-${idx}`}
                      className="flex items-center gap-3 p-2 rounded-xl bg-slate-950/70 [html:not(.dark)_&]:bg-white border border-slate-800 [html:not(.dark)_&]:border-slate-200"
                    >
                      {previewPoster ? (
                        <img
                          src={previewPoster}
                          alt={previewTitle}
                          className="w-10 h-14 object-cover rounded-lg shrink-0 bg-slate-800"
                        />
                      ) : (
                        <div className="w-10 h-14 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                          <Film className="w-4 h-4 text-slate-500" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold truncate text-white [html:not(.dark)_&]:text-slate-900">
                          {previewTitle}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          Embed: {previewEmbed}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={handleAdd}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-rose-950/40 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Tambahkan ke Daftar Website</span>
            </button>
          </div>
        </div>

        {/* Custom Added List */}
        {customDramas.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300 [html:not(.dark)_&]:text-slate-700">
                Film Ditambahkan Lewat Panel Ini ({customDramas.length})
              </h3>
              <button
                type="button"
                onClick={onClearCustomDramas}
                className="text-[11px] text-slate-400 hover:text-rose-400 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>Hapus Semua Tambahan</span>
              </button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {[...customDramas].reverse().map((item, revIdx) => {
                const origIdx = customDramas.length - 1 - revIdx;
                return (
                  <div
                    key={`${item.title}-${origIdx}`}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-900/60 [html:not(.dark)_&]:bg-slate-50 border border-slate-800 [html:not(.dark)_&]:border-slate-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.poster || item.linkPoster || item.posterUrl || ''}
                        alt={item.title || item.judul || 'Poster'}
                        className="w-9 h-12 object-cover rounded-lg shrink-0 bg-slate-800"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">
                          {item.title || item.judul}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {extractEmbedSrc(item.embedUrl || item.linkEmbed || item.embedCode || item.videoUrl) ||
                            item.embedUrl ||
                            item.linkEmbed}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveCustomDrama(origIdx)}
                      title="Hapus film ini"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Optional permanent code copy */}
            <div className="p-3 rounded-xl bg-slate-900/50 [html:not(.dark)_&]:bg-slate-100 border border-slate-800 [html:not(.dark)_&]:border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[11px] text-slate-400 [html:not(.dark)_&]:text-slate-600">
              <div className="flex items-start gap-2">
                <Code2 className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>
                  Ingin permanen di file untuk semua pengunjung? Salin lalu tempel ke{' '}
                  <code className="text-slate-200 [html:not(.dark)_&]:text-slate-900 font-mono">
                    RAW_DRAMA_LIST
                  </code>{' '}
                  di <code className="text-slate-200 [html:not(.dark)_&]:text-slate-900 font-mono">src/data/dramas.ts</code>.
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopySnippet}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 [html:not(.dark)_&]:bg-white border border-slate-700 [html:not(.dark)_&]:border-slate-300 hover:border-rose-500 text-slate-200 [html:not(.dark)_&]:text-slate-800 font-semibold flex items-center gap-1 transition-colors shrink-0"
              >
                {isCopiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopiedCode ? 'Disalin!' : 'Salin Data Teks'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 [html:not(.dark)_&]:border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 [html:not(.dark)_&]:bg-slate-200 hover:bg-slate-700 [html:not(.dark)_&]:hover:bg-slate-300 text-xs font-bold transition-colors"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
