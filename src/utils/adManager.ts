import { useEffect } from 'react';
import { AdConfig, DEFAULT_AD_CONFIG } from '../config/ads';

const STORAGE_KEY = 'xvidey_ad_config_v1';
const DEFAULT_SNAPSHOT_KEY = 'xvidey_ad_default_snapshot_v1';
const LEGACY_DIRECT_LINK_KEY = 'dramaku_direct_link';
const SMARTLINK_QUEUE_KEY = 'xvidey_smartlink_queue_v1';
const SMARTLINK_LAST_KEY = 'xvidey_smartlink_last_v1';

export interface ParsedSmartlink {
  url: string | null;
  urls: string[];
  scripts: string[];
  hasScript: boolean;
  type: 'empty' | 'url' | 'html-link' | 'script';
}

/**
 * Menganalisis input Smartlink: mendukung 1 atau banyak URL (dipisah per baris,
 * otomatis mengabaikan nomor urut seperti "1. "), tag <a href="...">, maupun kode <script>.
 */
export function parseSmartlink(raw: string): ParsedSmartlink {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return { url: null, urls: [], scripts: [], hasScript: false, type: 'empty' };
  }

  const urls: string[] = [];
  const scripts: string[] = [];

  // Cek apakah mengandung tag <script>
  const scriptMatches = trimmed.match(/<script[\s\S]*?<\/script>/gi);
  if (scriptMatches) {
    scripts.push(...scriptMatches);
  }

  // Cek apakah ada tag <a href="...">
  const anchorRegex = /<a\b[^>]*\bhref=["']([^"']+)["']/gi;
  let anchorMatch: RegExpExecArray | null;
  while ((anchorMatch = anchorRegex.exec(trimmed)) !== null) {
    const href = anchorMatch[1]?.trim();
    if (href && /^https?:\/\//i.test(href) && !urls.includes(href)) {
      urls.push(href);
    }
  }

  // Cek baris demi baris untuk URL langsung (mendukung format daftar bernomor "1. https://...")
  const lines = trimmed.split(/\r?\n/);
  for (const rawLine of lines) {
    // Hapus awalan nomor/bullet seperti "1. ", "2) ", "- "
    const line = rawLine.trim().replace(/^(?:\d+[.)]\s*|[-*•]\s*)/, '').trim();
    if (!line) continue;

    if (/^https?:\/\/[^\s"'<>]+$/i.test(line)) {
      if (!urls.includes(line)) {
        urls.push(line);
      }
    } else if (!/<script/i.test(line) && !/<a\b/i.test(line)) {
      const urlMatch = line.match(/https?:\/\/[^\s"'<>]+/i);
      if (urlMatch && urlMatch[0] && !/\.js(\?|$)/i.test(urlMatch[0])) {
        if (!urls.includes(urlMatch[0])) {
          urls.push(urlMatch[0]);
        }
      }
    }
  }

  const hasScript = scripts.length > 0 || /<script[\s>]/i.test(trimmed);

  if (urls.length > 0) {
    const isHtmlLink = /<a\b/i.test(trimmed);
    return {
      url: urls[0],
      urls,
      scripts,
      hasScript,
      type: isHtmlLink ? 'html-link' : 'url',
    };
  }

  if (hasScript) {
    return { url: null, urls: [], scripts: scripts.length ? scripts : [trimmed], hasScript: true, type: 'script' };
  }

  return { url: null, urls: [], scripts: [], hasScript: false, type: 'empty' };
}

/**
 * Mengacak array menggunakan algoritma Fisher-Yates.
 */
function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Memilih URL Smartlink berikutnya secara acak tanpa mengulang URL yang sama
 * sebelum seluruh daftar Smartlink selesai diputar (Shuffle-Bag Rotation).
 */
export function pickNextSmartlinkUrl(urls: string[]): string | null {
  if (!urls || urls.length === 0) return null;
  if (urls.length === 1) return urls[0];

  try {
    const lastUrl = localStorage.getItem(SMARTLINK_LAST_KEY);
    const savedQueueRaw = localStorage.getItem(SMARTLINK_QUEUE_KEY);
    let queue: string[] = savedQueueRaw ? JSON.parse(savedQueueRaw) : [];

    // Pastikan queue hanya berisi URL yang masih ada di daftar aktif saat ini
    const validSet = new Set(urls);
    queue = queue.filter((u) => validSet.has(u));

    // Jika antrian habis, buat antrian acak baru dari seluruh daftar URL
    if (queue.length === 0) {
      queue = shuffleArray(urls);
      // Hindari URL pertama siklus baru sama persis dengan URL terakhir yang baru dibuka
      if (lastUrl && queue.length > 1 && queue[0] === lastUrl) {
        const swapIdx = Math.floor(Math.random() * (queue.length - 1)) + 1;
        [queue[0], queue[swapIdx]] = [queue[swapIdx], queue[0]];
      }
    }

    const nextUrl = queue.shift() || urls[0];
    localStorage.setItem(SMARTLINK_QUEUE_KEY, JSON.stringify(queue));
    localStorage.setItem(SMARTLINK_LAST_KEY, nextUrl);
    return nextUrl;
  } catch {
    // Fallback acak sederhana jika localStorage tidak tersedia
    return urls[Math.floor(Math.random() * urls.length)];
  }
}

/**
 * Memicu Smartlink di tab baru dengan rotasi URL yang selalu berbeda-beda setiap klik.
 * Mengembalikan URL yang dibuka jika berhasil, atau null jika tidak ada URL.
 */
export function triggerSmartlink(smartlinkCode?: string): string | null {
  if (!smartlinkCode || !smartlinkCode.trim()) return null;
  const parsed = parseSmartlink(smartlinkCode);
  if (parsed.urls.length > 0) {
    const selectedUrl = pickNextSmartlinkUrl(parsed.urls);
    if (selectedUrl) {
      window.open(selectedUrl, '_blank', 'noopener,noreferrer');
      return selectedUrl;
    }
  }
  return null;
}

/**
 * Mengarahkan halaman saat ini langsung ke URL Smartlink berikutnya (rotasi acak tanpa pengulangan).
 */
export function redirectToSmartlink(smartlinkCode?: string): string | null {
  if (!smartlinkCode || !smartlinkCode.trim()) return null;
  const parsed = parseSmartlink(smartlinkCode);
  if (parsed.urls.length > 0) {
    const selectedUrl = pickNextSmartlinkUrl(parsed.urls);
    if (selectedUrl) {
      window.location.href = selectedUrl;
      return selectedUrl;
    }
  }
  return null;
}

/**
 * Memuat konfigurasi iklan (menggabungkan DEFAULT_AD_CONFIG dan penyimpanan browser).
 * Jika file src/config/ads.ts baru saja diubah, perubahan pada field tersebut otomatis diterapkan.
 */
export function loadAdConfig(): AdConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const snapshotRaw = localStorage.getItem(DEFAULT_SNAPSHOT_KEY);
    const prevDefaults: Partial<AdConfig> = snapshotRaw ? JSON.parse(snapshotRaw) : {};

    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AdConfig>;
      const merged: AdConfig = {
        smartlink:
          DEFAULT_AD_CONFIG.smartlink !== (prevDefaults.smartlink ?? '')
            ? DEFAULT_AD_CONFIG.smartlink
            : parsed.smartlink ?? DEFAULT_AD_CONFIG.smartlink,
        nativeBanner:
          DEFAULT_AD_CONFIG.nativeBanner !== (prevDefaults.nativeBanner ?? '')
            ? DEFAULT_AD_CONFIG.nativeBanner
            : parsed.nativeBanner ?? DEFAULT_AD_CONFIG.nativeBanner,
        popunder:
          DEFAULT_AD_CONFIG.popunder !== (prevDefaults.popunder ?? '')
            ? DEFAULT_AD_CONFIG.popunder
            : parsed.popunder ?? DEFAULT_AD_CONFIG.popunder,
        socialBar:
          DEFAULT_AD_CONFIG.socialBar !== (prevDefaults.socialBar ?? '')
            ? DEFAULT_AD_CONFIG.socialBar
            : parsed.socialBar ?? DEFAULT_AD_CONFIG.socialBar,
      };
      localStorage.setItem(DEFAULT_SNAPSHOT_KEY, JSON.stringify(DEFAULT_AD_CONFIG));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      return merged;
    }

    localStorage.setItem(DEFAULT_SNAPSHOT_KEY, JSON.stringify(DEFAULT_AD_CONFIG));

    // Migrasi otomatis dari key lama jika pernah disimpan sebelumnya (hanya jika DEFAULT_AD_CONFIG kosong)
    const legacyUrl = localStorage.getItem(LEGACY_DIRECT_LINK_KEY);
    if (!DEFAULT_AD_CONFIG.smartlink && legacyUrl && legacyUrl.trim() !== '') {
      return {
        ...DEFAULT_AD_CONFIG,
        smartlink: legacyUrl.trim(),
      };
    }
  } catch {
    // Abaikan jika storage tidak tersedia
  }

  return { ...DEFAULT_AD_CONFIG };
}

/**
 * Menyimpan konfigurasi iklan ke localStorage.
 */
export function saveAdConfig(config: AdConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    localStorage.setItem(DEFAULT_SNAPSHOT_KEY, JSON.stringify(DEFAULT_AD_CONFIG));
    // Reset antrian rotasi saat daftar Smartlink diperbarui agar langsung memakai daftar baru
    localStorage.removeItem(SMARTLINK_QUEUE_KEY);
    const parsed = parseSmartlink(config.smartlink);
    if (parsed.url) {
      localStorage.setItem(LEGACY_DIRECT_LINK_KEY, parsed.url);
    } else {
      localStorage.removeItem(LEGACY_DIRECT_LINK_KEY);
    }
  } catch {
    // Abaikan error penyimpanan
  }
}

/**
 * Menghapus override browser dan kembali ke DEFAULT_AD_CONFIG di src/config/ads.ts.
 */
export function resetAdConfigToFileDefault(): AdConfig {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(DEFAULT_SNAPSHOT_KEY);
    localStorage.removeItem(LEGACY_DIRECT_LINK_KEY);
    localStorage.removeItem(SMARTLINK_QUEUE_KEY);
    localStorage.removeItem(SMARTLINK_LAST_KEY);
  } catch {
    // Abaikan
  }
  return { ...DEFAULT_AD_CONFIG };
}

/**
 * Membuat string siap tempel untuk file src/config/ads.ts agar perubahan bersifat permanen di kode.
 */
export function generateAdsConfigFileCode(config: AdConfig): string {
  const escapeBackticks = (str: string) => str.replace(/`/g, '\\`').replace(/\$\{/g, '\\${');

  return `export interface AdConfig {
  smartlink: string;
  nativeBanner: string;
  popunder: string;
  socialBar: string;
}

export const DEFAULT_AD_CONFIG: AdConfig = {
  smartlink: \`${escapeBackticks(config.smartlink.trim())}\`,
  nativeBanner: \`${escapeBackticks(config.nativeBanner.trim())}\`,
  popunder: \`${escapeBackticks(config.popunder.trim())}\`,
  socialBar: \`${escapeBackticks(config.socialBar.trim())}\`,
};
`;
}

/**
 * Menyuntikkan script HTML mentah (seperti Popunder, Social Bar, atau Smartlink berbasis <script>)
 * ke dalam container target dan membersihkannya saat berubah.
 */
export function injectRawAdHtml(container: HTMLElement, htmlCode: string, slotAttribute: string): void {
  container.querySelectorAll(`[data-ad-slot="${slotAttribute}"]`).forEach((el) => el.remove());

  const trimmed = (htmlCode || '').trim();
  if (!trimmed) return;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = trimmed;

  const nodes = Array.from(wrapper.childNodes);
  nodes.forEach((node) => {
    if (node.nodeName.toLowerCase() === 'script') {
      const oldScript = node as HTMLScriptElement;
      const newScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach((attr) => {
        newScript.setAttribute(attr.name, attr.value);
      });
      if (oldScript.textContent) {
        newScript.textContent = oldScript.textContent;
      }
      newScript.setAttribute('data-ad-slot', slotAttribute);
      container.appendChild(newScript);
    } else if (node instanceof HTMLElement) {
      const clone = node.cloneNode(true) as HTMLElement;
      clone.setAttribute('data-ad-slot', slotAttribute);
      const nestedScripts = clone.querySelectorAll('script');
      nestedScripts.forEach((oldScript) => {
        const newScript = document.createElement('script');
        Array.from(oldScript.attributes).forEach((attr) => {
          newScript.setAttribute(attr.name, attr.value);
        });
        if (oldScript.textContent) {
          newScript.textContent = oldScript.textContent;
        }
        oldScript.parentNode?.replaceChild(newScript, oldScript);
      });
      container.appendChild(clone);
    }
  });
}

/**
 * Hook React untuk menyuntikkan script global (Popunder, Social Bar, dan Smartlink jika berupa <script>).
 * Jika kosong (""), tidak ada script apa pun yang disuntikkan.
 */
export function useInjectGlobalAdScripts(config: AdConfig): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    // 1. Popunder
    injectRawAdHtml(document.head, config.popunder, 'global-popunder');

    // 2. Social Bar
    injectRawAdHtml(document.body, config.socialBar, 'global-social-bar');

    // 3. Smartlink berbasis <script> (jika pengguna menempelkan tag <script>)
    const smartlinkParsed = parseSmartlink(config.smartlink);
    if (smartlinkParsed.hasScript && smartlinkParsed.scripts.length > 0) {
      injectRawAdHtml(document.body, smartlinkParsed.scripts.join('\n'), 'global-smartlink-script');
    } else {
      document.body.querySelectorAll('[data-ad-slot="global-smartlink-script"]').forEach((el) => el.remove());
    }

    return () => {
      document.head.querySelectorAll('[data-ad-slot="global-popunder"]').forEach((el) => el.remove());
      document.body.querySelectorAll('[data-ad-slot="global-social-bar"]').forEach((el) => el.remove());
      document.body.querySelectorAll('[data-ad-slot="global-smartlink-script"]').forEach((el) => el.remove());
    };
  }, [config.popunder, config.socialBar, config.smartlink]);
}

/**
 * Hook untuk mengarahkan pengunjung ke iklan Smartlink saat mencoba klik kanan,
 * Inspect Element (F12, Ctrl+Shift+I/J/C, Cmd+Opt+I/J/C), atau View Source (Ctrl+U / Cmd+U).
 */
export function useSmartlinkProtection(smartlinkCode?: string, disabled = false): void {
  useEffect(() => {
    if (typeof document === 'undefined' || disabled) return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      redirectToSmartlink(smartlinkCode);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isInspectShortcut =
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(key)) ||
        (e.metaKey && e.altKey && ['i', 'j', 'c'].includes(key));
      const isViewSourceShortcut =
        (e.ctrlKey && !e.shiftKey && !e.altKey && key === 'u') ||
        (e.metaKey && key === 'u');

      if (isInspectShortcut || isViewSourceShortcut) {
        e.preventDefault();
        e.stopPropagation();
        redirectToSmartlink(smartlinkCode);
      }
    };

    document.addEventListener('contextmenu', handleContextMenu, true);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [smartlinkCode, disabled]);
}
