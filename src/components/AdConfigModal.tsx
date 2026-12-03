import React, { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  Save,
  Check,
  Link2,
  ChevronDown,
  ChevronUp,
  Copy,
  Trash2,
  Code2,
  LayoutTemplate,
  Layers,
  MessageSquare,
} from 'lucide-react';
import { AdConfig } from '../config/ads';
import {
  parseSmartlink,
  triggerSmartlink,
  generateAdsConfigFileCode,
  resetAdConfigToFileDefault,
} from '../utils/adManager';

interface AdConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  adConfig: AdConfig;
  onSaveAdConfig: (config: AdConfig) => void;
  onShowToast: (title: string, message: string, type?: 'info' | 'success' | 'warning') => void;
}

export const AdConfigModal: React.FC<AdConfigModalProps> = ({
  isOpen,
  onClose,
  adConfig,
  onSaveAdConfig,
  onShowToast,
}) => {
  const [draft, setDraft] = useState<AdConfig>(adConfig);
  const [showOtherAds, setShowOtherAds] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopiedCode, setIsCopiedCode] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft(adConfig);
      const hasOtherAds =
        adConfig.nativeBanner.trim() !== '' ||
        adConfig.popunder.trim() !== '' ||
        adConfig.socialBar.trim() !== '';
      setShowOtherAds(hasOtherAds);
    }
  }, [isOpen, adConfig]);

  if (!isOpen) return null;

  const parsedSmartlink = parseSmartlink(draft.smartlink);

  const handleSave = () => {
    const cleaned: AdConfig = {
      smartlink: draft.smartlink.trim(),
      nativeBanner: draft.nativeBanner.trim(),
      popunder: draft.popunder.trim(),
      socialBar: draft.socialBar.trim(),
    };
    onSaveAdConfig(cleaned);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2200);
    onShowToast(
      'Iklan Diperbarui',
      cleaned.smartlink
        ? 'Konfigurasi Smartlink berhasil disimpan dan langsung aktif!'
        : 'Konfigurasi iklan disimpan.',
      'success'
    );
  };

  const handleTestSmartlink = () => {
    const openedUrl = triggerSmartlink(draft.smartlink);
    if (openedUrl) {
      onShowToast(
        'Smartlink Diuji',
        parsedSmartlink.urls.length > 1
          ? `Membuka Smartlink acak (${parsedSmartlink.urls.length} link tersedia di rotasi)`
          : 'Membuka tautan Smartlink di tab baru',
        'info'
      );
    } else if (parsedSmartlink.hasScript) {
      onShowToast(
        'Format Script',
        'Smartlink berbentuk <script> akan aktif otomatis setelah Anda menekan Simpan.',
        'info'
      );
    } else {
      onShowToast(
        'Smartlink Kosong',
        'Masukkan URL Smartlink atau kode script Smartlink terlebih dahulu.',
        'warning'
      );
    }
  };

  const handleClearOtherAds = () => {
    setDraft((prev) => ({
      ...prev,
      nativeBanner: '',
      popunder: '',
      socialBar: '',
    }));
    onShowToast(
      'Slot Lain Dikosongkan',
      'Native Banner, Popunder, dan Social Bar dikosongkan. Klik Simpan untuk menerapkan.',
      'info'
    );
  };

  const handleCopyConfigFile = async () => {
    const code = generateAdsConfigFileCode(draft);
    try {
      await navigator.clipboard.writeText(code);
      setIsCopiedCode(true);
      setTimeout(() => setIsCopiedCode(false), 2500);
      onShowToast(
        'Kode Disalin',
        'Kode siap ditempel ke file src/config/ads.ts untuk disimpan permanen.',
        'success'
      );
    } catch {
      onShowToast('Gagal Menyalin', 'Silakan salin secara manual.', 'warning');
    }
  };

  const handleResetToDefault = () => {
    const def = resetAdConfigToFileDefault();
    setDraft(def);
    onSaveAdConfig(def);
    onShowToast('Reset Berhasil', 'Konfigurasi dikembalikan ke isi file src/config/ads.ts.', 'info');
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
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Pengaturan Iklan Smartlink</h2>
              <p className="text-xs text-slate-400">
                Ubah Smartlink dengan cepat atau tambah Native Banner, Popunder & Social Bar kapan saja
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

        {/* SECTION 1: SMARTLINK (UTAMA) */}
        <div className="space-y-2.5 p-4 rounded-xl bg-slate-900/70 [html:not(.dark)_&]:bg-slate-50 border border-rose-500/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-rose-400 [html:not(.dark)_&]:text-rose-600 flex items-center gap-1.5">
              <ExternalLink className="w-4 h-4" />
              <span>URL atau Script Iklan SMARTLINK (Aktif Utama)</span>
            </label>
            <div className="flex items-center gap-2">
              {draft.smartlink.trim() !== '' && (
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, smartlink: '' }))}
                  className="text-[11px] text-slate-400 hover:text-rose-400 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Hapus</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleTestSmartlink}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 [html:not(.dark)_&]:text-amber-600 hover:bg-amber-500/25 font-semibold flex items-center gap-1 transition-colors"
              >
                <span>Uji Smartlink</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          </div>

          <textarea
            rows={5}
            value={draft.smartlink}
            onChange={(e) => setDraft((prev) => ({ ...prev, smartlink: e.target.value }))}
            placeholder="Tempel 1 atau banyak URL Smartlink (1 link per baris) atau kode <script> Smartlink di sini..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0b0e] [html:not(.dark)_&]:bg-white border border-slate-700/80 [html:not(.dark)_&]:border-slate-300 font-mono text-xs text-slate-100 [html:not(.dark)_&]:text-slate-900 focus:outline-none focus:border-rose-500"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-slate-400">
            <span>
              {parsedSmartlink.type === 'url' && (
                <span className="text-emerald-400 [html:not(.dark)_&]:text-emerald-600 font-medium">
                  {parsedSmartlink.urls.length > 1
                    ? `✓ Terdeteksi ${parsedSmartlink.urls.length} URL Smartlink — setiap klik otomatis membuka iklan yang berbeda-beda.`
                    : '✓ Terdeteksi 1 URL Smartlink — otomatis terbuka di tab baru saat poster/tombol Play diklik.'}
                </span>
              )}
              {parsedSmartlink.type === 'html-link' && (
                <span className="text-emerald-400 [html:not(.dark)_&]:text-emerald-600 font-medium">
                  ✓ Terdeteksi {parsedSmartlink.urls.length} tautan Smartlink dari tag HTML.
                </span>
              )}
              {parsedSmartlink.type === 'script' && (
                <span className="text-emerald-400 [html:not(.dark)_&]:text-emerald-600 font-medium">
                  ✓ Terdeteksi sebagai Script Smartlink — akan dijalankan otomatis di halaman.
                </span>
              )}
              {parsedSmartlink.type === 'empty' && (
                <span>
                  Mendukung banyak URL (1 link per baris untuk rotasi otomatis) maupun kode script HTML.
                </span>
              )}
            </span>
          </div>
        </div>

        {/* SECTION 2: OPSIONAL IKLAN LAINNYA (KOSONG BY DEFAULT) */}
        <div className="rounded-xl border border-slate-800 [html:not(.dark)_&]:border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowOtherAds((prev) => !prev)}
            className="w-full flex items-center justify-between px-4 py-3 bg-slate-900/40 [html:not(.dark)_&]:bg-slate-50 hover:bg-slate-800/50 [html:not(.dark)_&]:hover:bg-slate-100 transition-colors text-left"
          >
            <div>
              <span className="text-xs font-bold text-slate-200 [html:not(.dark)_&]:text-slate-800 block">
                Slot Iklan Tambahan (Opsional — Biarkan Kosong Jika Belum Dipakai)
              </span>
              <span className="text-[11px] text-slate-400">
                Native Banner, Popunder, dan Social Bar siap pakai kapan pun Anda ingin menambahkannya
              </span>
            </div>
            {showOtherAds ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            )}
          </button>

          {showOtherAds && (
            <div className="p-4 space-y-4 border-t border-slate-800 [html:not(.dark)_&]:border-slate-200 text-xs">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleClearOtherAds}
                  className="text-[11px] text-slate-400 hover:text-rose-400 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Kosongkan Semua Iklan Tambahan</span>
                </button>
              </div>

              {/* Native Banner */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-300 [html:not(.dark)_&]:text-slate-700 flex items-center gap-1.5">
                  <LayoutTemplate className="w-3.5 h-3.5 text-sky-400" />
                  <span>Script Native Banner (Opsional)</span>
                </label>
                <textarea
                  rows={2}
                  value={draft.nativeBanner}
                  onChange={(e) => setDraft((prev) => ({ ...prev, nativeBanner: e.target.value }))}
                  placeholder="Biarkan kosong jika tidak dipakai. Tempel kode HTML + <script> Native Banner di sini nanti..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 [html:not(.dark)_&]:bg-slate-50 border border-slate-700/80 [html:not(.dark)_&]:border-slate-300 font-mono text-[11px] text-slate-200 [html:not(.dark)_&]:text-slate-800 focus:outline-none focus:border-rose-500"
                />
              </div>

              {/* Popunder */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-300 [html:not(.dark)_&]:text-slate-700 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  <span>Script Popunder (Opsional)</span>
                </label>
                <textarea
                  rows={2}
                  value={draft.popunder}
                  onChange={(e) => setDraft((prev) => ({ ...prev, popunder: e.target.value }))}
                  placeholder="Biarkan kosong jika tidak dipakai. Tempel kode <script>...</script> Popunder di sini nanti..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 [html:not(.dark)_&]:bg-slate-50 border border-slate-700/80 [html:not(.dark)_&]:border-slate-300 font-mono text-[11px] text-slate-200 [html:not(.dark)_&]:text-slate-800 focus:outline-none focus:border-rose-500"
                />
              </div>

              {/* Social Bar */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-300 [html:not(.dark)_&]:text-slate-700 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Script Social Bar (Opsional)</span>
                </label>
                <textarea
                  rows={2}
                  value={draft.socialBar}
                  onChange={(e) => setDraft((prev) => ({ ...prev, socialBar: e.target.value }))}
                  placeholder="Biarkan kosong jika tidak dipakai. Tempel kode <script>...</script> Social Bar di sini nanti..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 [html:not(.dark)_&]:bg-slate-50 border border-slate-700/80 [html:not(.dark)_&]:border-slate-300 font-mono text-[11px] text-slate-200 [html:not(.dark)_&]:text-slate-800 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Tip untuk edit permanen via kode */}
        <div className="p-3 rounded-xl bg-slate-900/50 [html:not(.dark)_&]:bg-slate-100 border border-slate-800 [html:not(.dark)_&]:border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[11px] text-slate-400 [html:not(.dark)_&]:text-slate-600">
          <div className="flex items-start gap-2">
            <Code2 className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>
              Ingin berlaku permanen untuk semua pengunjung? Salin konfigurasi lalu tempel ke file{' '}
              <code className="text-slate-200 [html:not(.dark)_&]:text-slate-900 font-mono">
                src/config/ads.ts
              </code>
              .
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetToDefault}
              className="px-2.5 py-1.5 rounded-lg border border-slate-700 [html:not(.dark)_&]:border-slate-300 hover:bg-slate-800 [html:not(.dark)_&]:hover:bg-slate-200 text-slate-300 [html:not(.dark)_&]:text-slate-700 font-semibold transition-colors"
            >
              Reset Default
            </button>
            <button
              type="button"
              onClick={handleCopyConfigFile}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 [html:not(.dark)_&]:bg-white border border-slate-700 [html:not(.dark)_&]:border-slate-300 hover:border-rose-500 text-slate-200 [html:not(.dark)_&]:text-slate-800 font-semibold flex items-center gap-1 transition-colors"
            >
              {isCopiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{isCopiedCode ? 'Disalin!' : 'Salin Kode ads.ts'}</span>
            </button>
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-3 border-t border-slate-800 [html:not(.dark)_&]:border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white [html:not(.dark)_&]:hover:text-slate-900"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-rose-950/40 transition-all"
          >
            {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{isSaved ? 'Tersimpan!' : 'Simpan & Aktifkan'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
