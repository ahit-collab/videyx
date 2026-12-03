export interface VideoMetadata {
  title?: string;
  poster?: string;
  duration?: string;
}

// In-memory cache for resolved player metadata
const metadataCache = new Map<string, VideoMetadata>();

export async function resolveVideoMetadata(embedUrl?: string): Promise<VideoMetadata | null> {
  if (!embedUrl) return null;

  // 1. Eporner embed
  const epornerMatch = embedUrl.match(/eporner\.com\/embed\/([a-zA-Z0-9]+)/i);
  if (epornerMatch && epornerMatch[1]) {
    const videoId = epornerMatch[1];
    if (metadataCache.has(videoId)) return metadataCache.get(videoId)!;
    try {
      const res = await fetch(`https://www.eporner.com/api/v2/video/id/?id=${videoId}`);
      if (res.ok) {
        const data = await res.json();
        const poster = data.default_thumb?.src || (data.thumbs && data.thumbs[0]?.src);
        const meta: VideoMetadata = {
          title: data.title,
          poster: poster,
          duration: data.length_min ? `${data.length_min} min` : undefined,
        };
        metadataCache.set(videoId, meta);
        return meta;
      }
    } catch {
      // ignore network errors
    }
  }

  // 2. YouTube embed
  const ytMatch = embedUrl.match(/(?:youtube\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
  if (ytMatch && ytMatch[1]) {
    const videoId = ytMatch[1];
    if (metadataCache.has(videoId)) return metadataCache.get(videoId)!;
    const fallbackPoster = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    try {
      const res = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`);
      if (res.ok) {
        const data = await res.json();
        const meta: VideoMetadata = {
          title: data.title,
          poster: fallbackPoster,
        };
        metadataCache.set(videoId, meta);
        return meta;
      }
    } catch {
      // ignore
    }
    return { poster: fallbackPoster };
  }

  // 3. Dailymotion embed
  const dmMatch = embedUrl.match(/dailymotion\.com\/embed\/video\/([a-zA-Z0-9]+)/i);
  if (dmMatch && dmMatch[1]) {
    const videoId = dmMatch[1];
    if (metadataCache.has(videoId)) return metadataCache.get(videoId)!;
    try {
      const res = await fetch(`https://api.dailymotion.com/video/${videoId}?fields=title,thumbnail_720_url`);
      if (res.ok) {
        const data = await res.json();
        const meta: VideoMetadata = {
          title: data.title,
          poster: data.thumbnail_720_url,
        };
        metadataCache.set(videoId, meta);
        return meta;
      }
    } catch {
      // ignore
    }
    return {
      poster: `https://www.dailymotion.com/thumbnail/video/${videoId}`,
    };
  }

  return null;
}
