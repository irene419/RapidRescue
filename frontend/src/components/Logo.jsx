export function LogoMark({ className = 'w-16 h-16' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M32 58C10 41 4 29 4 20 4 12 10 6 18 6c6 0 11 3 14 9 3-6 8-9 14-9 8 0 14 6 14 14 0 9-6 21-28 38Z"
        fill="#ef4444"
      />
      <rect x="28" y="18" width="8" height="24" rx="2" fill="#fff" />
      <rect x="20" y="26" width="24" height="8" rx="2" fill="#fff" />
    </svg>
  )
}

export default function Logo({ size = 'md', stacked = false }) {
  const text = size === 'lg' ? 'text-4xl' : 'text-2xl'
  const mark = size === 'lg' ? 'w-20 h-20' : 'w-10 h-10'
  return (
    <div className={`flex items-center gap-2 ${stacked ? 'flex-col' : ''}`}>
      <LogoMark className={mark} />
      <span className={`${text} font-extrabold tracking-tight text-ink`}>
        Rapid<span className="text-brand">Rescue</span>
      </span>
    </div>
  )
}