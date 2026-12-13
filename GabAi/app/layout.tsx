import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { BottomNav } from '@/components/nav/BottomNav'
import { SiteHeader } from '@/components/nav/SiteHeader'
import './globals.css'

export const metadata: Metadata = {
  title: 'GabAI — Gabay sa Bawat Bisita',
  description: 'Gabay ng pasyente sa paghahanda, konsulta, at pag-uwi — para sa mga health center at ospital sa Metro Manila.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#510400',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fil">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-dvh flex-col bg-brand-bg font-body text-brand-text">
        <SiteHeader />
        <div className="flex-1 pb-24 md:pb-0">{children}</div>
        <footer className="mt-12 hidden w-full max-w-7xl self-center border-t border-brand-line px-6 py-6 text-sm text-brand-text/60 md:block">
          <Link href="/about" className="underline-offset-4 hover:underline">
            Tungkol sa GabAI
          </Link>
        </footer>
        <BottomNav />
      </body>
    </html>
  )
}
