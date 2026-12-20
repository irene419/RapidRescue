import { STATUSES, STATUS_LABELS } from '../lib/status'
import { CheckIcon } from './icons'

export default function StatusTimeline({ status }) {
  const current = STATUSES.indexOf(status)

  return (
    <ol>
      {STATUSES.map((s, i) => {
        const resolved = status === 'resolved'
        const done = i < current || resolved
        const active = i === current && !resolved
        return (
          <li key={s} className="relative flex gap-4 pb-6 last:pb-0">
            {i < STATUSES.length - 1 && (
              <span
                className={`absolute left-[11px] top-6 h-full w-0.5 ${
                  i < current ? 'bg-brand' : 'bg-line'
                }`}
              />
            )}
            <span
              className={`relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${
                done
                  ? 'border-brand bg-brand text-white'
                  : active
                    ? 'border-brand bg-white'
                    : 'border-line bg-white'
              }`}
            >
              {done && <CheckIcon className="h-3.5 w-3.5" />}
              {active && <span className="h-2 w-2 rounded-full bg-brand" />}
            </span>
            <span className={`text-sm ${done || active ? 'font-semibold' : 'text-muted'}`}>
              {STATUS_LABELS[s]}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
