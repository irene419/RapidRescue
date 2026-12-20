export const STATUSES = ['submitted', 'under_review', 'assistance_assigned', 'resolved']

export const STATUS_LABELS = {
  submitted: 'Submitted',
  under_review: 'Under review',
  assistance_assigned: 'Assistance assigned',
  resolved: 'Resolved',
}

export const STATUS_PILL = {
  submitted: 'bg-blush-deep text-brand-dark',
  under_review: 'bg-yellow-100 text-yellow-800',
  assistance_assigned: 'bg-blue-100 text-blue-800',
  resolved: 'bg-green-100 text-green-700',
}

// Plain descriptions of what each stored status means, nothing more
export const STATUS_NOTES = {
  submitted: 'Your report has been saved. It has not been reviewed yet.',
  under_review: 'An administrator is reviewing your report.',
  assistance_assigned: 'An administrator has marked assistance as assigned to this report.',
  resolved: 'An administrator has marked this report as resolved.',
}

// Mirrors the transitions the backend allows
export const NEXT_STATUSES = {
  submitted: ['under_review', 'resolved'],
  under_review: ['assistance_assigned', 'resolved'],
  assistance_assigned: ['resolved'],
  resolved: [],
}