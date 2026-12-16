import type { Metadata, Viewport } from 'next'
import { Inter, Outfit } from 'next/font/google'
import Link from 'next/link'
import { BottomNav } from '@/components/nav/BottomNav'
import { SiteHeader } from '@/components/nav/SiteHeader'
import './globals.css'

// Self-hosted by next/font: no render-blocking request to Google Fonts.
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-inter', display: 'swap' })
const outfit = Outfit({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-outfit', display: 'swap' })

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
    <html lang="fil" className={`${inter.variable} ${outfit.variable}`}>
      <body className="flex min-h-dvh flex-col bg-brand-bg font-body text-brand-text">
        <SiteHeader />
        <div className="flex-1 pb-24 md:pb-0">{children}</div>
        <footer className="mt-12 hidden w-full max-w-7xl self-center border-t border-brand-line px-6 py-6 text-sm text-brand-text/70 md:block">
          <Link href="/about" className="underline-offset-4 hover:underline">
            Tungkol sa GabAI
          </Link>
        </footer>
        <BottomNav />
      </body>
    </html>
  )
}
