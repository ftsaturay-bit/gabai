import type { UserProfile } from '@/lib/store'

export const CITIES = ['Caloocan', 'Las Piñas', 'Makati', 'Manila', 'Quezon City', 'Taguig']

export const PHILHEALTH_LABELS: Record<UserProfile['philHealth'], string> = {
  yes: 'Oo',
  no: 'Hindi',
  'not-sure': 'Hindi sigurado',
}

export const LANGUAGE_LABELS: Record<UserProfile['language'], string> = {
  filipino: 'Filipino',
  taglish: 'Taglish',
  english: 'English',
}
