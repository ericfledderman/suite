import { useMemo, useState } from 'react'
import Autocomplete from '@mui/joy/Autocomplete'
import Chip from '@mui/joy/Chip'
import FormControl from '@mui/joy/FormControl'
import FormLabel from '@mui/joy/FormLabel'
import IconButton from '@mui/joy/IconButton'
import Typography from '@mui/joy/Typography'

function normalizeOption(option) {
  if (typeof option === 'string') return { value: option, label: option }
  return {
    ...option,
    value: option.value ?? option.id ?? option,
    label: option.label ?? option.title ?? option.name ?? '',
  }
}

function RelationField({ label, value, onChange, options = [], allowCreate, relationTitle = 'Item', onCreate, required, variant, disabled }) {
  const [inputValue, setInputValue] = useState('')
  const normalized = useMemo(() => options.map(normalizeOption), [options])
  const selected = normalized.find((option) => option.value === value) ?? null
  const filtered = (items, state) => {
    const query = state.inputValue.trim()
    const matches = items.filter((option) => option.label.toLowerCase().includes(query.toLowerCase()))
    const exact = items.some((option) => option.label.trim().toLowerCase() === query.toLowerCase())
    if (query && allowCreate && !exact) {
      return [...matches, { kind: 'create', inputValue: query, label: `Create ${relationTitle}: ${query}` }]
    }
    return matches
  }

  return (
    <FormControl required={required} sx={{ width: '100%' }}>
      <FormLabel>{label}</FormLabel>
      <Autocomplete
        value={selected}
        inputValue={inputValue}
        options={normalized}
        getOptionLabel={(option) => option?.label ?? ''}
        isOptionEqualToValue={(option, next) => option.value === next.value}
        filterOptions={filtered}
        placeholder={`Search ${label}...`}
        variant={variant}
        disabled={disabled}
        onChange={(_, next) => {
          if (next?.kind === 'create') { setInputValue(''); onCreate?.(next.inputValue) }
          else { setInputValue(''); onChange?.({ target: { value: next?.value ?? '' } }) }
        }}
        onInputChange={(_, next) => setInputValue(next)}
        startDecorator={selected ? <Chip size="sm" variant="soft" color="neutral" endDecorator={<IconButton size="sm" variant="plain" color="neutral" aria-label={`Clear ${label}`} onMouseDown={(event) => event.preventDefault()} onClick={(event) => { event.stopPropagation(); setInputValue(''); onChange?.({ target: { value: '' } }) }}>×</IconButton>}>{selected.label}</Chip> : null}
        renderOption={(props, option) => (
          <li {...props} key={option.kind === 'create' ? `create:${option.inputValue}` : String(option.value)}>
            {option.kind === 'create' ? <Typography level="body-sm" color="primary">{option.label}</Typography> : option.label}
          </li>
        )}
        slotProps={{ input: { autoComplete: 'off' } }}
      />
    </FormControl>
  )
}

export default RelationField
