import { useNavigate } from 'react-router-dom'
import { ArrowLeftIcon } from './icons'

export default function PageHeader({ title }) {
  const navigate = useNavigate()
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-xl items-center gap-3 px-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="grid h-10 w-10 place-items-center rounded-full hover:bg-blush"
        >
          <ArrowLeftIcon />
        </button>
        <h1 className="text-base font-semibold">{title}</h1>
      </div>
    </header>
  )
}