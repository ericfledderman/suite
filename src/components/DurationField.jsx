import { useEffect, useRef, useState } from 'react'
import FormControl from '@mui/joy/FormControl'
import FormHelperText from '@mui/joy/FormHelperText'
import FormLabel from '@mui/joy/FormLabel'
import Input from '@mui/joy/Input'
import { formatDuration } from './formatDuration.js'

function DurationField({ label, value, onChange, required, min, variant, helperText = null }) {
  const lastValue = useRef(value)
  const [display, setDisplay] = useState(() => formatDuration(value))

  useEffect(() => {
    if (value !== lastValue.current) {
      lastValue.current = value
      setDisplay(formatDuration(value))
    }
  }, [value])

  function handleChange(event) {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 6)
    const next = digits.length > 2 ? `${digits.slice(0, -2)}:${digits.slice(-2)}` : digits
    setDisplay(next)
    const minutes = digits.length > 0 ? Number(digits.slice(0, -2) || 0) * 60 + Number(digits.slice(-2)) : ''
    const nextValue = minutes === '' ? '' : Math.max(Number(min) || 0, minutes)
    lastValue.current = nextValue
    onChange?.({ target: { value: nextValue } })
  }

  return (
    <FormControl required={required} sx={{ width: '100%' }}>
      <FormLabel>{label}</FormLabel>
      <Input
        type="text"
        inputMode="numeric"
        placeholder="0:00"
        value={display}
        onChange={handleChange}
        variant={variant}
      />
      {helperText == null ? null : <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  )
}

export default DurationField
