'use client'

import { ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from './Button'

/** Shows a one-time consent card. Children render only after consent is given (remembered in localStorage). */
export function ConsentNotice({
  storageKey,
  message,
  onAccept,
  children,
}: {
  storageKey: string
  message: string
  onAccept?: () => void
  children: React.ReactNode
}) {
  const [accepted, setAccepted] = useState<boolean | null>(null)

  useEffect(() => {
    setAccepted(localStorage.getItem(storageKey) === 'true')
  }, [storageKey])

  if (accepted === null) return null
  if (accepted) return <>{children}</>

  return (
    <div className="rounded-2xl border border-brand-line bg-brand-card p-5">
      <div className="flex gap-3">
        <ShieldCheck className="mt-0.5 shrink-0 text-brand-success" size={22} />
        <p className="text-sm text-brand-text/85">{message}</p>
      </div>
      <Button
        className="mt-4 w-full sm:w-auto"
        onClick={() => {
          localStorage.setItem(storageKey, 'true')
          setAccepted(true)
          onAccept?.()
        }}
      >
        Sige, pumapayag ako
      </Button>
    </div>
  )
}
