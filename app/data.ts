export interface PackageItem {
  name: string;
  price: number;
  photos: number;
  extra: string;
}

export interface GalleryItem {
  url: string;
  title: string;
  category: string;
}

export interface ReelItem {
  url: string;
  title: string;
  category?: string;
  caption?: string;
  createdAt?: string;
}

export interface Content {
  name: string;
  tagline: string;
  phone: string;
  intro: string;
  about: string;
  packages: PackageItem[];
  gallery: GalleryItem[];
  reels: ReelItem[];
  newYearPopupEnabled: boolean;
}

export const REEL_CATEGORIES = [
  'Portraits',
  'Weddings',
  'Birthdays',
  'Events',
  'Behind the Scenes',
] as const;

export const initial: Content = {
  name: 'Nimzara',
  tagline: 'Capture. Create. Cherish.',
  phone: '0764812487',
  intro: 'Your story, seen differently.',
  about:
    'At Nimzara Photography & Studio, we capture your most precious moments and milestones. Thoughtful photography, creative editing, and memories made to last.',
  packages: [
    { name: 'Essential', price: 9000, photos: 30, extra: 'Custom reel for Facebook' },
    {
      name: 'Signature',
      price: 12000,
      photos: 35,
      extra: 'Custom reel for Facebook · Digital album',
    },
    {
      name: 'Prestige',
      price: 13500,
      photos: 40,
      extra: 'Custom reel for Facebook · One framed photo',
    },
  ],
  gallery: [
    { url: '/images/portrait.jpg', title: 'A moment of stillness', category: 'Portraits' },
  ],
  reels: [],
  newYearPopupEnabled: true,
};

export function normalizeContent(raw: unknown): Content {
  if (!raw || typeof raw !== 'object') return { ...initial };
  const data = raw as Partial<Content>;
  return {
    name: typeof data.name === 'string' ? data.name : initial.name,
    tagline: typeof data.tagline === 'string' ? data.tagline : initial.tagline,
    phone: typeof data.phone === 'string' ? data.phone : initial.phone,
    intro: typeof data.intro === 'string' ? data.intro : initial.intro,
    about: typeof data.about === 'string' ? data.about : initial.about,
    packages: Array.isArray(data.packages) ? data.packages : initial.packages,
    gallery: Array.isArray(data.gallery) ? data.gallery : initial.gallery,
    newYearPopupEnabled: typeof data.newYearPopupEnabled === 'boolean' ? data.newYearPopupEnabled : true,
    reels: Array.isArray(data.reels)
      ? data.reels
          .filter(
            (r): r is ReelItem =>
              Boolean(r) && typeof r.url === 'string' && typeof r.title === 'string',
          )
          .map((r) => ({
            url: r.url,
            title: r.title,
            category: typeof r.category === 'string' && r.category ? r.category : 'Portraits',
            caption: typeof r.caption === 'string' ? r.caption : '',
            createdAt: typeof r.createdAt === 'string' ? r.createdAt : undefined,
          }))
      : [],
  };
}
