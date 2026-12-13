'use client'

import { motion, useScroll, useTransform } from 'motion/react'
import Image from 'next/image'
import type { ReactNode } from 'react'

interface PhoneFrameProps {
  src: string
  alt: string
  /** Preload the screenshot (use for the hero image only). */
  preload?: boolean
  /** Start tilted and straighten over the first 400px of page scroll. */
  tilt?: boolean
  className?: string
}

const FRAME = 'relative aspect-[9/19.5] w-full rounded-[2.25rem] bg-[#1d0a06] p-2 shadow-card-hover'

// Only the hero phone tilts, so only it subscribes to scroll. Reduced motion straightens it via [data-tilt] in globals.css.
function TiltFrame({ className, children }: { className: string; children: ReactNode }) {
  const { scrollY } = useScroll()
  const rotate = useTransform(scrollY, [0, 400], [-4, 0])
  return (
    <motion.div data-tilt style={{ rotate }} className={`${FRAME} ${className}`}>
      {children}
    </motion.div>
  )
}

// A CSS phone around a real app screenshot, so the frame stays sharp at any size.
export function PhoneFrame({ src, alt, preload = false, tilt = false, className = '' }: PhoneFrameProps) {
  const screen = (
    <>
      <div aria-hidden className="absolute top-3.5 left-1/2 z-10 h-1.5 w-14 -translate-x-1/2 rounded-full bg-white/15" />
      <div className="relative h-full w-full overflow-hidden rounded-[1.75rem] bg-brand-bg">
        <Image src={src} alt={alt} fill preload={preload} sizes="(min-width: 1024px) 320px, 240px" className="object-cover object-top" />
      </div>
    </>
  )
  if (tilt) return <TiltFrame className={className}>{screen}</TiltFrame>
  return <div className={`${FRAME} ${className}`}>{screen}</div>
}
