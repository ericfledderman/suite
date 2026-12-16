import Stack from '@mui/joy/Stack'
import Typography from '@mui/joy/Typography'

function ReadOnlyValue({ label, value, format }) {
  let display = value == null || value === ''
    ? '—'
    : typeof value === 'object'
      ? value.name ?? value.title ?? value.email ?? value.id ?? '—'
      : String(value)

  if (format === 'date' && display !== '—') {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(display)
    if (match) display = `${match[2]}/${match[3]}/${match[1]}`
  }

  return (
    <Stack spacing={0.5}>
      <Typography level="body-xs" sx={{ color: 'text.tertiary' }}>{label}</Typography>
      <Typography level="body-md">{display}</Typography>
    </Stack>
  )
}

export default ReadOnlyValue
