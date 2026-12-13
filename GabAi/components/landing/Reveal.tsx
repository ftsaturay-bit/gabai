'use client'

import { motion } from 'motion/react'
import type { ReactNode } from 'react'

// Fades content up into place the first time it scrolls into view.
// Reduced motion is handled in globals.css ([data-reveal] is forced visible), not here:
// a JS branch would differ between server and client and React keeps the server's hidden style.
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      data-reveal
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay }}
    >
      {children}
    </motion.div>
  )
}
