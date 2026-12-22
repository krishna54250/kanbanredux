export function parseDue(due) {
  if (typeof due !== 'string') return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(due)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null
  return date
}

export function isOverdue(due) {
  const date = parseDue(due)
  if (!date) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date < today
}

export function formatDue(due) {
  const date = parseDue(due)
  if (!date) return typeof due === 'string' ? due : ''
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}
