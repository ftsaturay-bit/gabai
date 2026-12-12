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
    icons: [{ src: '/GabAI-logo.png', sizes: 'any', type: 'image/png' }],
  }
}
