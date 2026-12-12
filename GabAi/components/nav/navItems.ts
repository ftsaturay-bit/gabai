import { BookHeart, HeartPulse, Siren, type LucideIcon } from 'lucide-react'

export const NAV_ITEMS: { label: string; href: string; icon: LucideIcon; danger?: boolean }[] = [
  { label: 'Bisita', href: '/visit', icon: HeartPulse },
  { label: 'Alaala', href: '/alaala', icon: BookHeart },
  { label: 'Emergency', href: '/emergency', icon: Siren, danger: true },
]

export const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`)
