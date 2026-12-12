'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_ITEMS, isActive } from './navItems'

export function BottomNav() {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Pangunahing menu"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-brand-line bg-brand-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-3">
        {NAV_ITEMS.map(({ label, href, icon: Icon, danger }) => {
          const active = isActive(pathname, href)
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold ${
                  danger ? 'text-brand-danger' : active ? 'text-brand-primary' : 'text-brand-text/60'
                }`}
              >
                <span
                  className={`flex h-8 w-12 items-center justify-center rounded-full ${
                    danger ? 'bg-brand-danger text-white' : active ? 'bg-brand-soft' : ''
                  }`}
                >
                  <Icon size={20} />
                </span>
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
