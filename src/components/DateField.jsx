import { useEffect, useMemo, useState } from 'react'
import Box from '@mui/joy/Box'
import Button from '@mui/joy/Button'
import FormControl from '@mui/joy/FormControl'
import FormHelperText from '@mui/joy/FormHelperText'
import FormLabel from '@mui/joy/FormLabel'
import IconButton from '@mui/joy/IconButton'
import Input from '@mui/joy/Input'
import Sheet from '@mui/joy/Sheet'
import Stack from '@mui/joy/Stack'
import Typography from '@mui/joy/Typography'

const pad = (part) => String(part).padStart(2, '0')
const isoDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

function toDisplay(value) {
  if (!value) return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  return match ? `${match[2]}/${match[3]}/${match[1]}` : ''
}

function toIso(display) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(display)
  if (!match) return ''
  const [, month, day, year] = match
  const date = new Date(Number(year), Number(month) - 1, Number(day))
  return date.getFullYear() === Number(year) && date.getMonth() === Number(month) - 1 && date.getDate() === Number(day)
    ? `${year}-${month}-${day}`
    : ''
}

function DateField({ label, value, onChange, required, variant, format = 'timestamp', helperText = null, readOnly = false }) {
  const [focused, setFocused] = useState(false)
  const [display, setDisplay] = useState(() => toDisplay(value))
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [month, setMonth] = useState(() => {
    const date = value ? new Date(`${String(value).slice(0, 10)}T12:00:00`) : new Date()
    return new Date(date.getFullYear(), date.getMonth(), 1)
  })

  useEffect(() => setDisplay(toDisplay(value)), [value])

  const calendarDays = useMemo(() => {
    const start = new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay())
    return Array.from({ length: 42 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index))
  }, [month])

  function handleDateChange(event) {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 8)
    const next = digits.length > 4 ? `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
      : digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
    setDisplay(next)
    onChange?.({ target: { value: toIso(next) } })
  }

  function chooseDate(date) {
    const iso = isoDate(date)
    setDisplay(toDisplay(iso))
    onChange?.({ target: { value: format === 'date' ? iso : `${iso}T${String(value ?? '').slice(11, 16) || '00:00'}` } })
    setCalendarOpen(false)
  }

  const selected = value ? String(value).slice(0, 10) : ''
  const isDateOnly = format === 'date'

  return (
    <FormControl required={required} sx={{ width: '100%', position: 'relative' }}>
      <FormLabel>{label}</FormLabel>
      <Input
        type={isDateOnly ? 'text' : format === 'time' ? 'time' : 'datetime-local'}
        inputMode={isDateOnly ? 'numeric' : undefined}
        placeholder={isDateOnly && focused ? 'MM/DD/YYYY' : ''}
        value={isDateOnly ? display : value ?? ''}
        onChange={isDateOnly ? handleDateChange : onChange}
        readOnly={readOnly}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        variant={variant}
        endDecorator={format === 'time' || readOnly ? null : (
          <IconButton aria-label="Choose date" variant="plain" color="neutral" onClick={() => {
            setMonth(selected ? new Date(`${selected}T12:00:00`) : new Date())
            setCalendarOpen((open) => !open)
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" />
            </svg>
          </IconButton>
        )}
        sx={{ '& input::placeholder': { color: 'text.tertiary', opacity: 1 } }}
      />
      {calendarOpen && format !== 'time' ? <Sheet variant="outlined" sx={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, p: 1.5, width: 304, zIndex: 1500, borderRadius: 'md', boxShadow: 'lg', bgcolor: 'background.surface' }}>
        <Stack spacing={1.25} sx={{ width: 280 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <IconButton size="sm" variant="plain" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>‹</IconButton>
            <Typography level="title-sm">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Typography>
            <IconButton size="sm" variant="plain" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>›</IconButton>
          </Stack>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center' }}>
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => <Typography key={day} level="body-xs" sx={{ color: 'text.tertiary', py: 0.5 }}>{day}</Typography>)}
            {calendarDays.map((date) => {
              const iso = isoDate(date)
              const inMonth = date.getMonth() === month.getMonth()
              return <Button key={iso} size="sm" variant={selected === iso ? 'solid' : 'plain'} color={selected === iso ? 'primary' : 'neutral'} onClick={() => chooseDate(date)} sx={{ minWidth: 0, px: 0, opacity: inMonth ? 1 : 0.4 }}>{date.getDate()}</Button>
            })}
          </Box>
        </Stack>
      </Sheet> : null}
      {helperText == null ? null : <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  )
}

export default DateField
