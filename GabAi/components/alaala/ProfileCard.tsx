'use client'

import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card, SectionLabel } from '@/components/ui/Card'
import { CITIES, LANGUAGE_LABELS, PHILHEALTH_LABELS } from '@/lib/profile'
import { getOrCreateUserId, useGabAiStore, type UserProfile } from '@/lib/store'

const selectClass =
  'mt-1 min-h-11 w-full rounded-xl border border-brand-line bg-brand-surface px-3 text-[15px] outline-none focus:border-brand-primary'

export function ProfileCard() {
  const user = useGabAiStore((s) => s.user)
  const setUser = useGabAiStore((s) => s.setUser)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<Pick<UserProfile, 'city' | 'philHealth' | 'language'>>({
    city: user?.city ?? '',
    philHealth: user?.philHealth ?? 'not-sure',
    language: user?.language ?? 'taglish',
  })

  const save = () => {
    setUser({ id: user?.id ?? getOrCreateUserId(), onboardingComplete: true, ...draft })
    setEditing(false)
  }

  if (editing) {
    return (
      <Card>
        <SectionLabel>Ang profile ko</SectionLabel>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm font-bold">
            Lungsod
            <select className={selectClass} value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })}>
              <option value="">— Pumili —</option>
              {CITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-bold">
            PhilHealth
            <select
              className={selectClass}
              value={draft.philHealth}
              onChange={(e) => setDraft({ ...draft, philHealth: e.target.value as UserProfile['philHealth'] })}
            >
              {Object.entries(PHILHEALTH_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-bold">
            Wika
            <select
              className={selectClass}
              value={draft.language}
              onChange={(e) => setDraft({ ...draft, language: e.target.value as UserProfile['language'] })}
            >
              {Object.entries(LANGUAGE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setEditing(false)}>
            Kanselahin
          </Button>
          <Button onClick={save}>I-save</Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="flex items-start justify-between gap-3">
      <div>
        <SectionLabel>Ang profile ko</SectionLabel>
        {user ? (
          <p className="text-[15px]">
            {user.city || 'Walang lungsod'} · PhilHealth: {PHILHEALTH_LABELS[user.philHealth]} · {LANGUAGE_LABELS[user.language]}
          </p>
        ) : (
          <p className="text-[15px] text-brand-text/65">Wala pang profile.</p>
        )}
      </div>
      <Button variant="ghost" className="min-h-9 shrink-0 px-3 py-1 text-xs" onClick={() => setEditing(true)}>
        <Pencil size={14} /> Baguhin
      </Button>
    </Card>
  )
}
