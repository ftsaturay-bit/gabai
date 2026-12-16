'use client'

import { Phone } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_ITEMS, isActive } from './navItems'

export function SiteHeader() {
  const pathname = usePathname()
  const main = NAV_ITEMS.filter((i) => !i.danger)
  const emergency = NAV_ITEMS.find((i) => i.danger)
  return (
    <header className="sticky top-0 z-50 border-b border-brand-line/70 bg-white/70 backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 justify-self-start" aria-label="GabAI home">
          <Image src="/icons/logo-144.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" priority />
          <span className="font-heading text-2xl font-extrabold tracking-tight">
            <span className="text-brand-text">Gab</span>
            <span className="text-brand-primary">AI</span>
          </span>
        </Link>

        <nav aria-label="Pangunahing menu" className="hidden md:block">
          <ul className="flex gap-1 rounded-full bg-brand-primary/[0.07] p-1">
            {main.map(({ label, href, icon: Icon }) => {
              const active = isActive(pathname, href)
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-10 items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${
                      active ? 'bg-brand-surface text-brand-primary shadow-card' : 'text-brand-text/65 hover:text-brand-text'
                    }`}
                  >
                    <Icon size={16} />
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {emergency && (
          <Link
            href={emergency.href}
            aria-current={isActive(pathname, emergency.href) ? 'page' : undefined}
            className={`hidden min-h-10 items-center gap-2 justify-self-end rounded-full border px-4 text-sm font-bold transition-colors md:flex ${
              isActive(pathname, emergency.href)
                ? 'border-brand-danger bg-brand-danger text-white'
                : 'border-brand-danger/40 bg-white text-brand-danger hover:bg-brand-danger/5'
            }`}
          >
            <Phone size={15} />
            {emergency.label}
          </Link>
        )}
      </div>
    </header>
  )
}
