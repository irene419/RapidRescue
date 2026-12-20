export default function SosButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="SOS. Tap to request help"
      className="relative mx-auto grid h-64 w-64 place-items-center rounded-full bg-brand/10
        transition-transform active:scale-95 sm:h-72 sm:w-72"
    >
      <span className="absolute inset-5 rounded-full bg-brand/20" />
      <span
        className="relative flex h-44 w-44 flex-col items-center justify-center rounded-full
          bg-brand text-white shadow-[0_12px_32px_rgba(239,68,68,0.45)] sm:h-48 sm:w-48"
      >
        <span className="text-5xl font-extrabold tracking-tight">SOS</span>
        <span className="mt-1 max-w-[7rem] text-xs leading-tight">Tap to request help</span>
      </span>
    </button>
  )
}