'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_ITEMS, isActive } from './navItems'

export function SiteHeader() {
  const pathname = usePathname()
  return (
    <header className="sticky top-0 z-50 border-b border-brand-line bg-brand-bg/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="GabAI home">
          <Image src="/GabAI-logo.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" priority />
          <span className="font-heading text-2xl font-extrabold tracking-tight">
            <span className="text-brand-text">Gab</span>
            <span className="text-brand-primary">AI</span>
          </span>
        </Link>
        <nav aria-label="Pangunahing menu" className="hidden items-center gap-2 md:flex">
          {NAV_ITEMS.map(({ label, href, icon: Icon, danger }) => {
            const active = isActive(pathname, href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  danger
                    ? 'bg-brand-danger text-white hover:bg-[#8f1e18]'
                    : active
                      ? 'bg-brand-primary text-white'
                      : 'text-brand-text hover:bg-brand-soft'
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
