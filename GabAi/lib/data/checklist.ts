import type { NeedResult } from '@/lib/classify'
import type { FacilityRef } from '@/lib/visit'

export interface ChecklistItem {
  id: string
  title: string
  detail: string
  how: string
  cost: string
  time: string
}

const PGH_DOCS = [
  {
    id: 'bluecard', title: 'PGH Blue Card',
    desc: 'Out-Patient Registration Card — required for all OPD and specialty visits',
    how: 'Go to PGH OPD Registration, Ground Floor, Main Bldg (Taft Avenue entrance). Arrive before 6:00 AM. Bring valid ID + 1 piece 1×1 photo.',
    cost: 'Free', time: '1–2 hours queue',
    dest: 'PGH OPD Registration', destQuery: 'Philippine General Hospital', guideType: 'pgh', showPlan: true,
  },
  {
    id: 'ocra', title: 'OCRA Online Appointment Slip',
    desc: 'Required for all specialty OPD consultations at PGH',
    how: 'Go to ocra.pgh.gov.ph → Register using your Blue Card number → Select department → Book a slot → Print or screenshot the confirmation.',
    cost: 'Free', time: '5 minutes online (2–4 weeks wait for slot)',
    dest: '', destQuery: '', guideType: '', showPlan: false,
  },
  {
    id: 'referral_pgh', title: 'Valid Referral Form / Letter',
    desc: 'From a lower-level facility (BHC or district hospital). Not required for ER cases.',
    how: 'Get a referral from your Barangay Health Center or district hospital. Bring your current complaints. The doctor will assess and write the referral.',
    cost: 'Free', time: 'Same day (30–90 mins due to queue)',
    dest: 'Barangay Health Center', destQuery: 'Barangay Health Center near me', guideType: 'bhc', showPlan: false,
  },
  {
    id: 'abstract', title: 'Clinical Abstract / Medical Certificate',
    desc: 'Summary of your medical history from a previous doctor — required for specialty cases',
    how: 'Return to the Medical Records Section of the hospital or clinic where you were previously treated. Fill a request form. Processing takes 3–7 working days.',
    cost: '₱100–₱500 (govt); ₱500+ (private)', time: '3–7 working days',
    dest: '', destQuery: '', guideType: '', showPlan: false,
  },
  {
    id: 'philhealth_pgh', title: 'PhilHealth ID or MDR Printout',
    desc: 'For Malasakit Center / PhilHealth co-pay coverage at PGH',
    how: 'Download your Member Data Record (MDR) from philhealth.gov.ph → Members Portal, or visit any PhilHealth branch with your valid ID.',
    cost: 'Free', time: 'Instant online, or 15–30 mins walk-in',
    dest: 'PhilHealth Branch', destQuery: 'PhilHealth branch', guideType: 'philhealth', showPlan: false,
  },
  {
    id: 'indigency_pgh', title: 'Certificate of Indigency',
    desc: 'For PGH Social Work / Charity service classification (required for full subsidy)',
    how: 'Get from your Barangay Hall. PGH Social Work Section (Ground Floor, Main Bldg) can also assist with indigent patient classification.',
    cost: 'Free (some barangays charge ₱50–₱100)', time: '15–30 minutes',
    dest: 'Barangay Hall', destQuery: 'Barangay Hall', guideType: 'barangay', showPlan: false,
  },
]

const GENERAL_DOCS = [
  {
    id: 'id', title: 'Valid Government-Issued ID',
    desc: 'Primary ID: Passport, Driver\'s License, UMID, Postal ID, PhilSys',
    how: 'Bring any original valid primary government ID. If unavailable, bring a Barangay Clearance with a Company or School ID.',
    cost: 'Free to present', time: 'Immediate',
    dest: '', destQuery: '', guideType: '', showPlan: false,
  },
  {
    id: 'mdr', title: 'PhilHealth ID or MDR',
    desc: 'Required for PhilHealth Konsulta / co-pay deductions',
    how: 'Log in to philhealth.gov.ph → Members Portal → Download MDR. Or go to the nearest PhilHealth branch with your valid ID.',
    cost: 'Free', time: 'Instant online, or 15–30 mins walk-in',
    dest: 'PhilHealth Branch', destQuery: 'PhilHealth branch', guideType: 'philhealth', showPlan: false,
  },
  {
    id: 'indigency', title: 'Certificate of Indigency',
    desc: 'For Medical Assistance / Malasakit Center',
    how: 'Go to your Barangay Hall. Tell the secretary you need it for a hospital visit. Bring valid ID.',
    cost: 'Free (some charge ₱50–₱100)', time: '15–30 minutes',
    dest: 'Barangay Hall', destQuery: 'Barangay Hall', guideType: 'barangay', showPlan: false,
  },
  {
    id: 'referral', title: 'Referral Letter',
    desc: 'Required for secondary and tertiary hospitals; not needed for ER',
    how: 'Go to your nearest Barangay Health Center. A doctor will examine you and write the referral for free.',
    cost: 'Free', time: '30–90 minutes (queue)',
    dest: 'Barangay Health Center', destQuery: 'Barangay Health Center near me', guideType: 'bhc', showPlan: false,
  },
  {
    id: 'guarantee', title: 'Guarantee Letter (DSWD / PCSO / Malasakit)',
    desc: 'Brings financial assistance for hospital bills, labs, or medicines',
    how: 'Get your Medical Abstract and Hospital Bill. Submit these to the Malasakit Center inside the hospital, or to a DSWD/PCSO branch.',
    cost: 'Free', time: '1–2 days processing',
    dest: 'DSWD Branch', destQuery: 'DSWD Branch', guideType: 'dswd', showPlan: false,
  },
  {
    id: 'records', title: 'Previous Medical Records / Lab Results',
    desc: 'For specialty consultations requiring your history',
    how: 'Return to the Medical Records Section of your previous clinic or hospital. Fill a request form and pay any applicable fee.',
    cost: '₱100–₱300 (govt); ₱500+ (private)', time: '3–7 working days',
    dest: '', destQuery: '', guideType: '', showPlan: false,
  },
]

// ── Mini OSM Leaflet Map Component ────────────────────────────────────────────

type RawDoc = (typeof GENERAL_DOCS)[number]

const toItem = (d: RawDoc): ChecklistItem => ({
  id: d.id,
  title: d.title,
  detail: d.desc,
  how: d.how,
  cost: d.cost,
  time: d.time,
})

/** PGH has its own requirements; every other facility uses the general list. */
export function buildChecklist(facility: FacilityRef | null, result: NeedResult | null): ChecklistItem[] {
  void result
  return (facility?.id === 'h4' ? PGH_DOCS : GENERAL_DOCS).map(toItem)
}
