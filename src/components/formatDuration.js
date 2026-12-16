export function formatDuration(minutes) {
  const total = Number(minutes)
  if (!Number.isFinite(total) || total < 0) return ''
  const hours = Math.floor(total / 60)
  const remainder = Math.floor(total % 60)
  return `${hours}:${String(remainder).padStart(2, '0')}`
}
