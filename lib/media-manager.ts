// CENTRALIZED MEDIA MANAGER
// Simple way to handle all images, videos, thumbnails, logos, etc.

export interface MediaAsset {
  id: string;
  type: 'image' | 'video' | 'thumbnail' | 'logo' | 'icon' | 'banner';
  url: string;
  alt?: string;
  title?: string;
  width?: number;
  height?: number;
  category: 'hero' | 'logo' | 'dashboard' | 'content' | 'footer' | 'general';
}

// CENTRALIZED MEDIA ASSETS
export const MEDIA_ASSETS: Record<string, MediaAsset> = {
  // LOGOS
  'logo-main': {
    id: 'logo-main',
    type: 'logo',
    url: '/placeholder-logo.png',
    alt: 'Eliquick Logo',
    category: 'logo'
  },
  'logo-white': {
    id: 'logo-white',
    type: 'logo',
    url: '/placeholder-logo.png',
    alt: 'Eliquick White Logo',
    category: 'logo'
  },

  // HERO SECTION
  'hero-main': {
    id: 'hero-main',
    type: 'image',
    url: '/placeholder-user.jpg',
    alt: 'Eliquick Learning Platform',
    category: 'hero'
  },
  'hero-student': {
    id: 'hero-student',
    type: 'image',
    url: '/placeholder-user.jpg',
    alt: 'Student Learning',
    category: 'hero'
  },
  'hero-girl': {
    id: 'hero-girl',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&h=600&fit=crop&crop=face&auto=format',
    alt: 'Girl Student Learning with Laptop',
    width: 600,
    height: 600,
    category: 'hero'
  },

  // DASHBOARD THUMBNAILS
  'dashboard-student': {
    id: 'dashboard-student',
    type: 'thumbnail',
    url: '/placeholder-user.jpg',
    alt: 'Student Dashboard',
    width: 400,
    height: 300,
    category: 'dashboard'
  },
  'dashboard-teacher': {
    id: 'dashboard-teacher',
    type: 'thumbnail',
    url: '/placeholder-user.jpg',
    alt: 'Teacher Dashboard',
    width: 400,
    height: 300,
    category: 'dashboard'
  },
  'dashboard-parent': {
    id: 'dashboard-parent',
    type: 'thumbnail',
    url: '/placeholder-user.jpg',
    alt: 'Parent Dashboard',
    width: 400,
    height: 300,
    category: 'dashboard'
  },

  // CONTENT IMAGES
  'content-featured-1': {
    id: 'content-featured-1',
    type: 'image',
    url: '/placeholder-user.jpg',
    alt: 'Featured Content 1',
    category: 'content'
  },
  'content-featured-2': {
    id: 'content-featured-2',
    type: 'image',
    url: '/placeholder-user.jpg',
    alt: 'Featured Content 2',
    category: 'content'
  },

  // VIDEOS
  'demo-video': {
    id: 'demo-video',
    type: 'video',
    url: 'https://www.youtube.com/embed/your-video-id',
    title: 'Eliquick Platform Demo',
    category: 'general'
  },

  // GENERAL PLACEHOLDERS
  'placeholder-user': {
    id: 'placeholder-user',
    type: 'image',
    url: '/placeholder-user.jpg',
    alt: 'User Placeholder',
    category: 'general'
  },
  'placeholder-logo': {
    id: 'placeholder-logo',
    type: 'logo',
    url: '/placeholder-logo.png',
    alt: 'Logo Placeholder',
    category: 'general'
  }
};

// SIMPLE GETTER FUNCTIONS
export function getMedia(id: string): MediaAsset | undefined {
  return MEDIA_ASSETS[id];
}

export function getImageUrl(id: string): string {
  const media = MEDIA_ASSETS[id];
  return media?.url || '/placeholder.jpg';
}

export function getLogoUrl(id: string): string {
  const media = MEDIA_ASSETS[id];
  return media?.url || '/placeholder-logo.png';
}

export function getVideoUrl(id: string): string {
  const media = MEDIA_ASSETS[id];
  return media?.url || '';
}

// CATEGORY FILTERS
export function getHeroImages(): MediaAsset[] {
  return Object.values(MEDIA_ASSETS).filter(m => m.category === 'hero');
}

export function getLogos(): MediaAsset[] {
  return Object.values(MEDIA_ASSETS).filter(m => m.type === 'logo');
}

export function getDashboardThumbnails(): MediaAsset[] {
  return Object.values(MEDIA_ASSETS).filter(m => m.category === 'dashboard');
}

export function getContentImages(): MediaAsset[] {
  return Object.values(MEDIA_ASSETS).filter(m => m.category === 'content');
}

// ADD NEW MEDIA ASSET
export function addMediaAsset(asset: MediaAsset): void {
  MEDIA_ASSETS[asset.id] = asset;
}

// UPDATE EXISTING ASSET
export function updateMediaAsset(id: string, updates: Partial<MediaAsset>): void {
  if (MEDIA_ASSETS[id]) {
    MEDIA_ASSETS[id] = { ...MEDIA_ASSETS[id], ...updates };
  }
}
