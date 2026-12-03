import React, { useEffect, useRef } from 'react';
import { injectRawAdHtml } from '../utils/adManager';

interface NativeBannerAdProps {
  id?: string;
  script?: string;
  className?: string;
}

/**
 * Komponen Native Banner Dinamis.
 * - Jika `script` kosong (""), komponen TIDAK menampilkan apa-apa (null)
 *   sehingga tampilan web tetap bersih sesuai keinginan pengguna.
 * - Jika `script` diisi, kode HTML + <script> Native Banner otomatis dijalankan di sini.
 */
export const NativeBannerAd: React.FC<NativeBannerAdProps> = ({
  id = 'native-banner-slot',
  script = '',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trimmedScript = script.trim();

  useEffect(() => {
    if (!containerRef.current) return;
    if (!trimmedScript) {
      containerRef.current.innerHTML = '';
      return;
    }
    injectRawAdHtml(containerRef.current, trimmedScript, `native-banner-${id}`);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [trimmedScript, id]);

  if (!trimmedScript) {
    return null;
  }

  return (
    <div
      id={id}
      ref={containerRef}
      className={`w-full my-5 flex flex-col items-center justify-center overflow-hidden ${className}`}
    />
  );
};

interface HorizontalBannerProps {
  id?: string;
  slotNumber?: 1 | 2;
  customScript?: string;
}

/**
 * Slot Banner Horizontal (hanya tampil jika `customScript` diisi; jika kosong tidak menampilkan placeholder).
 */
export const HorizontalBannerAd: React.FC<HorizontalBannerProps> = ({
  id = 'banner-horizontal',
  customScript = '',
}) => {
  return <NativeBannerAd id={id} script={customScript} />;
};

interface SquareBannerProps {
  id?: string;
  slotNumber?: 1 | 2;
  customScript?: string;
  className?: string;
}

/**
 * Slot Banner Kotak / Sidebar (hanya tampil jika `customScript` diisi; jika kosong tidak menampilkan placeholder).
 */
export const SquareBannerAd: React.FC<SquareBannerProps> = ({
  id = 'banner-kotak',
  customScript = '',
  className = '',
}) => {
  return <NativeBannerAd id={id} script={customScript} className={className} />;
};
