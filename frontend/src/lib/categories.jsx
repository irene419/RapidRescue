import { CarIcon, DotsIcon, FireIcon, MedicalIcon, ShieldIcon } from '../components/icons'

// Values must match the categories the backend accepts
export const CATEGORIES = [
  { value: 'medical', label: 'Medical', icon: MedicalIcon },
  { value: 'accident', label: 'Accident', icon: CarIcon },
  { value: 'fire', label: 'Fire', icon: FireIcon },
  { value: 'security', label: 'Security', icon: ShieldIcon },
  { value: 'other', label: 'Other', icon: DotsIcon },
]

export const CATEGORY_LABELS = {
  medical: 'Medical emergency',
  accident: 'Road accident',
  fire: 'Fire',
  security: 'Security emergency',
  other: 'Other',
}