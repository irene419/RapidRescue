import { STATUS_LABELS, STATUS_PILL } from '../lib/status'

export default function StatusPill({ status }) {
  return (
    <span
      className={`inline-block shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${STATUS_PILL[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}