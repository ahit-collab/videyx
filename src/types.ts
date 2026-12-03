export interface Drama {
  id: string;
  title: string;
  originalTitle?: string;
  episodes: number;
  currentEp?: number;
  status: 'Ongoing' | 'Completed';
  year: number;
  genres: string[];
  rating: number;
  views: string;
  duration: string;
  ageRating: string;
  poster: string;
  backdrop: string;
  synopsis: string;
  cast: string[];
  director: string;
  country: string;
  videoUrl?: string;
  embedUrl?: string;
  featured?: boolean;
  isNewRelease?: boolean;
  isTrending?: boolean;
}

export type NavTab = 'home' | 'erotics' | 'hot' | 'china' | 'featured' | 'drama' | 'genre' | 'terbaru' | 'mylist';

export interface ToastMessage {
  id: string;
  type: 'info' | 'success' | 'warning';
  title: string;
  message: string;
}
