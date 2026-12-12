import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/navigator', destination: '/visit?stage=paghahanda', permanent: false },
      { source: '/navigator/before', destination: '/visit?stage=paghahanda', permanent: false },
      { source: '/navigator/during', destination: '/visit?stage=konsulta', permanent: false },
      { source: '/navigator/after', destination: '/visit?stage=pag-uwi', permanent: false },
      { source: '/history', destination: '/alaala', permanent: false },
      { source: '/dashboard', destination: '/', permanent: false },
    ]
  },
}

export default nextConfig
