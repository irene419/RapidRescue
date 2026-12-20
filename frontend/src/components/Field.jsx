export default function Field({ icon, right, label, className = '', ...props }) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <div
        className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3.5
          focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20"
      >
        <span className="text-muted">{icon}</span>
        <input
          aria-label={label}
          placeholder={label}
          className={`w-full bg-transparent text-base outline-none placeholder:text-muted/70 ${className}`}
          {...props}
        />
        {right}
      </div>
    </label>
  )
}
