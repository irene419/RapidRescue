const styles = {
  primary: 'bg-brand text-white hover:bg-brand-dark shadow-card',
  outline: 'border border-brand text-brand bg-white hover:bg-blush',
  soft: 'bg-blush-deep text-brand hover:bg-line',
}

export default function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  loading = false,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={loading || props.disabled}
      className={`w-full rounded-full px-6 py-3.5 text-base font-semibold transition-colors
        disabled:opacity-60 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...props}
    >
      {loading ? 'Please wait...' : children}
    </button>
  )
}