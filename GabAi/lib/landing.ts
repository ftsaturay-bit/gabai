// Everything the landing page says, in one place, so copy and sources stay checkable.

export const HOTLINES: { name: string; number: string; note: string }[] = [
  { name: 'Emergency Hotline', number: '911', note: 'Ambulansya, bumbero, pulis — 24/7' },
  { name: 'Philippine Red Cross', number: '143', note: 'Medikal na emergency at sakuna' },
  { name: 'DOH Hotline', number: '1555', note: 'Tanong sa kalusugan at referral' },
]

export const HERO_IMAGE = '/landing/hero-map.jpg'

export const STEPS: { title: 'Paghahanda' | 'Sa Konsulta' | 'Pag-uwi'; example: string }[] = [
  { title: 'Paghahanda', example: 'Alamin kung saan pupunta, magkano ang pamasahe, at ano ang dadalhin.' },
  { title: 'Sa Konsulta', example: 'Alamin ang karapatan mo, i-record ang bilin ng doktor, ipaliwanag ang lab result.' },
  { title: 'Pag-uwi', example: 'Buod ng bisita, susunod na hakbang, at kumusta ka na pagkalipas ng ilang araw.' },
]

export const FEATURES: { title: string; body: string; image: string; alt: string }[] = [
  {
    title: 'Saan pupunta',
    body: 'Mga pasilidad na malapit at angkop sa kailangan mo, may ruta at tantiyang pamasahe.',
    image: '/landing/hero-map.jpg',
    alt: 'Mapa ng Maynila na may napiling Philippine General Hospital at listahan ng pasilidad',
  },
  {
    title: 'Bilin ng doktor',
    body: 'I-record o i-type ang sinabi ng doktor. Inaayos namin ito sa malinaw na listahan: gamot, bawal, aktibidad, follow-up.',
    image: '/landing/recall.jpg',
    alt: 'Record button at listahan ng naka-save na bilin ng doktor ayon sa kategorya',
  },
  {
    title: 'Basahin ang lab result',
    body: 'Kunan ng litrato ang resulta. Ipinapaliwanag namin ito sa simpleng salita at itinuturo ang labas sa normal.',
    image: '/landing/scan.jpg',
    alt: 'Simpleng paliwanag ng lab result na may tatlong value at kung alin ang mataas',
  },
  {
    title: 'Alaala Ko',
    body: 'Bawat bisita, naka-save sa telepono mo lang. Walang account, walang server na nagtatago ng datos mo.',
    image: '/landing/alaala.jpg',
    alt: 'Listahan ng mga nakaraang bisita na may profile at bilang ng bisita',
  },
]

export const FIGURES: { value: string; label: string; source: string; url: string }[] = [
  {
    value: '44.4%',
    label: 'ng gastos sa kalusugan noong 2023 ay galing mismo sa bulsa ng mga pamilya',
    source: 'PSA, Philippine National Health Accounts 2023',
    url: 'https://psa.gov.ph/statistics/pnha',
  },
  {
    value: '51.5%',
    label: 'ng mga Pilipino ang may limitadong health literacy',
    source: 'First National Health Literacy Survey (Health Literacy Research and Practice, 2022)',
    url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9126056/',
  },
]
