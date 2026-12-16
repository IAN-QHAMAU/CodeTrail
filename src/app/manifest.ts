import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'CodeTrail',
    short_name: 'CodeTrail',
    description: 'Learn to build, communicate and understand technology, one small step at a time.',
    start_url: '/home',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#F8F7F2',
    theme_color: '#F8F7F2',
    categories: ['education', 'productivity'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Continue learning', url: '/learn', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Communication Lab', url: '/lab', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Tech Pulse', url: '/pulse', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
