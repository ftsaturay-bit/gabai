import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { buttonClass } from '@/components/ui/Button'
import { cardClass } from '@/components/ui/Card'
import { Reveal } from './Reveal'

export function Closing({ href }: { href: string }) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
      <Reveal className={`px-6 py-12 text-center sm:py-16 ${cardClass()}`}>
        <h2 className="font-heading text-3xl leading-[1.1] font-extrabold tracking-tight text-brand-primary sm:text-[2.6rem]">
          Handa ka na sa susunod mong bisita?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-brand-text/75">Libre, walang account, at naka-save lang sa telepono mo.</p>
        <Link href={href} className={buttonClass('primary', 'mt-8 min-h-14 px-8 text-base')}>
          Simulan <ArrowRight size={18} />
        </Link>
      </Reveal>
    </section>
  )
}
