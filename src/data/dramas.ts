import { Drama } from '../types';

/**
 * Format data film fleksibel:
 * 1) Minimalis: cukup isi `title`, `embedUrl`, dan `poster` (atau `judul`, `linkEmbed`, `linkPoster`).
 * 2) Lengkap / JSON: mendukung `posterUrl`, `bannerUrl`, `episodeCount`, `isFeatured`, `embedCode`, `views` angka/teks, dll.
 * 3) Teks cepat di `RAW_DRAMA_LIST`: tempel format `judul :`, `link embed :`, `link poster :`, `<IFRAME>`, atau JSON.
 * Urutan di website otomatis dibalik agar data terbaru tampil paling atas.
 */
export interface MovieEntry {
  title?: string;
  embedUrl?: string;
  poster?: string;
  // Alias Bahasa Indonesia & JSON eksternal (opsional):
  judul?: string;
  linkEmbed?: string;
  linkPoster?: string;
  posterUrl?: string;
  bannerUrl?: string;
  embedCode?: string;
  episodeCount?: number;
  viewCountFormatted?: string;
  isFeatured?: boolean;
  type?: string;
  // Field opsional (otomatis terisi jika dikosongkan):
  id?: string;
  originalTitle?: string;
  episodes?: number;
  status?: 'Ongoing' | 'Completed';
  year?: number;
  genres?: string[];
  rating?: number;
  views?: string | number;
  duration?: string;
  ageRating?: string;
  backdrop?: string;
  synopsis?: string;
  cast?: string[];
  director?: string;
  country?: string;
  videoUrl?: string;
  featured?: boolean;
  isNewRelease?: boolean;
  isTrending?: boolean;
}

export const DRAMA_LIST: MovieEntry[] = [
  {
    "id": "d229",
    "title": "Bokep Indo – Skandal SPG Handphone Dipake Sama Gadun",
    "episodeCount": 1,
    "year": 2025,
    "genres": [
      "Erotics",
      "Asian",
      "Drama"
    ],
    "posterUrl": "https://pixibay.cc/icdz9ge8td0l_t.jpg",
    "bannerUrl": "https://pixibay.cc/icdz9ge8td0l_t.jpg",
    "synopsis": "Skandal SPG Handphone Dipake Sama Gadun. Duration 157:08, 1,361,980 views. Synchronized thumbnail and direct embed player.",
    "rating": 9,
    "views": 1361980,
    "viewCountFormatted": "1,361,980",
    "isNewRelease": false,
    "isFeatured": true,
    "isTrending": true,
    "type": "Film Layar Lebar",
    "duration": "157:08",
    "director": "myself",
    "cast": [
      "Asian Actress",
      "Featured Star"
    ],
    "videoUrl": "https://morencius.com/embed/icdz9ge8td0l",
    "embedUrl": "https://morencius.com/embed/icdz9ge8td0l",
    "embedCode": "<iframe width=\"100%\" height=\"100%\" src=\"https://morencius.com/embed/icdz9ge8td0l/\" frameborder=\"0\" allowfullscreen></iframe>"
  },
];

/**
 * Alternatif super cepat: tempel daftar film format teks atau JSON di dalam tanda backtick (`) di bawah ini.
 * Contoh format:
 * judul : Judul Film Baru
 * link embed : https://...
 * link poster : https://...
 * <IFRAME SRC="https://..." ...></IFRAME>
 */
export const RAW_DRAMA_LIST = `
`;

export const CUSTOM_DRAMAS_STORAGE_KEY = 'xvidey_custom_dramas_v1';

/**
 * Mengekstrak URL dari teks link langsung ataupun tag <IFRAME SRC="..."> (huruf besar/kecil, bertanda kutip/tidak).
 */
export function extractEmbedSrc(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const normalizeProto = (u: string) => (u.startsWith('//') ? `https:${u}` : u);
  const quotedMatch = trimmed.match(/src\s*=\s*["']([^"']+)["']/i);
  if (quotedMatch && quotedMatch[1]) return normalizeProto(quotedMatch[1].trim());
  const unquotedMatch = trimmed.match(/src\s*=\s*([^\s>]+)/i);
  if (unquotedMatch && unquotedMatch[1] && /^(?:https?:)?\/\//i.test(unquotedMatch[1])) {
    return normalizeProto(unquotedMatch[1].trim());
  }
  if (/^(?:https?:)?\/\//i.test(trimmed)) {
    return normalizeProto(trimmed);
  }
  return null;
}

function tryParseJsonMovieEntries(trimmed: string): MovieEntry[] | null {
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return null;

  const candidates = [
    trimmed,
    // Dukung tempelan beberapa objek JSON dipisah koma tanpa kurung siku [...]
    `[${trimmed.replace(/,\s*$/, '')}]`,
  ];

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      const valid = list.filter(
        (item): item is MovieEntry =>
          Boolean(item && typeof item === 'object' && (item.title || item.judul))
      );
      if (valid.length > 0) return valid;
    } catch {
      // Coba kandidat berikutnya atau fallback ke parser teks
    }
  }
  return null;
}

export function parseRawDramaList(raw: string): MovieEntry[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  // 1. Cek jika input berupa JSON object atau JSON array
  const jsonParsed = tryParseJsonMovieEntries(trimmed);
  if (jsonParsed) return jsonParsed;

  // 2. Parser format teks baris demi baris (judul :, link embed :, link poster :, <IFRAME>)
  const entries: MovieEntry[] = [];
  let current: Partial<MovieEntry> = {};

  const pushCurrentIfValid = () => {
    const title = current.title?.trim();
    const poster = current.poster?.trim();
    const embedUrl = current.embedUrl?.trim();
    if (title && (poster || embedUrl)) {
      entries.push({
        title,
        embedUrl: embedUrl || '',
        poster: poster || '',
      });
    }
    current = {};
  };

  for (const rawLine of trimmed.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || /^[-=]{3,}$/.test(line)) {
      pushCurrentIfValid();
      continue;
    }

    const judulMatch = line.match(/^(?:judul|title)\s*:\s*(.+)$/i);
    if (judulMatch) {
      if (current.title) pushCurrentIfValid();
      current.title = judulMatch[1].trim();
      continue;
    }

    const embedMatch = line.match(/^(?:link\s*embed|embed(?:\s*url)?)\s*:\s*(.+)$/i);
    if (embedMatch) {
      const extracted = extractEmbedSrc(embedMatch[1]) || embedMatch[1].trim();
      current.embedUrl = extracted;
      continue;
    }

    const posterMatch = line.match(/^(?:link\s*poster|poster(?:\s*url)?)\s*:\s*(.+)$/i);
    if (posterMatch) {
      current.poster = posterMatch[1].trim();
      continue;
    }

    if (/<iframe\b/i.test(line)) {
      const extracted = extractEmbedSrc(line);
      if (extracted) {
        current.embedUrl = current.embedUrl || extracted;
      }
      continue;
    }
  }

  pushCurrentIfValid();
  return entries;
}

function createMovieId(title: string, customId: string | undefined, index: number): string {
  if (customId && customId.trim() !== '') {
    return customId.trim();
  }
  const baseSlug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'movie';
  return `${baseSlug}-${index + 1}`;
}

export function normalizeMovie(entry: MovieEntry, index: number): Drama {
  const title = (entry.title ?? entry.judul ?? 'Tanpa Judul').trim();
  const explicitEmbed = (entry.embedUrl ?? entry.linkEmbed ?? entry.embedCode)?.trim();
  const videoFallback =
    entry.videoUrl && !/\.(mp4|webm|ogg)(\?|$)/i.test(entry.videoUrl.trim())
      ? entry.videoUrl.trim()
      : undefined;
  const rawEmbed = explicitEmbed || videoFallback;
  const embedUrl = extractEmbedSrc(rawEmbed) || rawEmbed;
  const poster = (entry.poster ?? entry.linkPoster ?? entry.posterUrl ?? '').trim();
  const backdrop = (entry.backdrop ?? entry.bannerUrl ?? poster).trim() || poster;

  const viewsStr =
    entry.viewCountFormatted?.trim() ||
    (typeof entry.views === 'number'
      ? entry.views.toLocaleString('en-US')
      : String(entry.views ?? '').trim());

  return {
    id: createMovieId(title, entry.id, index),
    title,
    originalTitle: entry.originalTitle,
    episodes: entry.episodes ?? entry.episodeCount ?? 1,
    status: entry.status ?? 'Completed',
    year: entry.year ?? new Date().getFullYear(),
    genres: entry.genres ?? [],
    rating: entry.rating ?? 9.5,
    views: viewsStr,
    duration: entry.duration ?? 'Full Movie',
    ageRating: entry.ageRating ?? '18+',
    poster,
    backdrop,
    synopsis: entry.synopsis ?? '',
    cast: entry.cast ?? [],
    director: entry.director ?? '',
    country: entry.country ?? '',
    videoUrl: entry.videoUrl,
    embedUrl,
    featured: entry.featured ?? entry.isFeatured ?? false,
    isNewRelease: entry.isNewRelease ?? true,
    isTrending: entry.isTrending ?? false,
  };
}

export function loadCustomDramas(): MovieEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_DRAMAS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomDramas(entries: MovieEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CUSTOM_DRAMAS_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Abaikan error penyimpanan
  }
}

export function mergeAllDramas(customEntries: MovieEntry[] = []): Drama[] {
  const merged: MovieEntry[] = [
    ...DRAMA_LIST,
    ...parseRawDramaList(RAW_DRAMA_LIST),
    ...customEntries,
  ];
  return merged.map((entry, idx) => normalizeMovie(entry, idx)).reverse();
}

export function generateDramaEntriesSnippet(entries: MovieEntry[]): string {
  return entries
    .map((e) => {
      const title = (e.title ?? e.judul ?? '').trim();
      const rawEmbed = (e.embedUrl ?? e.linkEmbed ?? e.embedCode ?? e.videoUrl ?? '').trim();
      const embed = extractEmbedSrc(rawEmbed) || rawEmbed;
      const poster = (e.poster ?? e.linkPoster ?? e.posterUrl ?? '').trim();
      return `judul : ${title}\nlink embed : ${embed}\nlink poster : ${poster}`;
    })
    .join('\n\n');
}

// Urutan film dibalik agar data terbaru (yang ditambahkan terakhir) tampil paling atas
export const COMPLETE_DRAMA_LIST: Drama[] = mergeAllDramas();

export const GENRE_OPTIONS: string[] = [
  'Semua Genre',
  ...Array.from(new Set(COMPLETE_DRAMA_LIST.flatMap((d) => d.genres))),
];
