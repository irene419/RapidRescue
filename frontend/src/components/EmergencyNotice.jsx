export default function EmergencyNotice() {
  return (
    <p className="text-center text-xs text-muted">
      RapidRescue records your report but does not contact emergency services. In immediate
      danger, call{' '}
      <a href="tel:999" className="font-semibold text-brand">
        999
      </a>{' '}
      or{' '}
      <a href="tel:112" className="font-semibold text-brand">
        112
      </a>
      .
    </p>
  )
}