import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GabAI',
    short_name: 'GabAI',
    description: 'Gabay sa bawat bisita sa ospital o health center.',
    start_url: '/visit',
    display: 'standalone',
    background_color: '#f2ecdc',
    theme_color: '#510400',
    // Small sizes: the 4096px original is 3.6 MB and was downloaded on every page load.
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
