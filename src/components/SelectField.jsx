import FormControl from '@mui/joy/FormControl'
import FormLabel from '@mui/joy/FormLabel'
import Option from '@mui/joy/Option'
import Select from '@mui/joy/Select'
import ColorDot from './ColorDot.jsx'

function SelectField({
  label,
  value,
  onChange,
  options = [],
  required,
  placeholder = null,
  variant,
  multiple = false,
}) {
  const selectedOption = multiple ? null : options.find((option) => option.value === value)

  return (
    <FormControl required={required} sx={{ width: '100%' }}>
      <FormLabel>{label}</FormLabel>
      <Select
        value={multiple ? (Array.isArray(value) ? value : []) : value === '' ? null : value}
        onChange={onChange}
        variant={variant}
        multiple={multiple}
        startDecorator={selectedOption?.color ? <ColorDot color={selectedOption.color} /> : undefined}
        {...(placeholder == null ? {} : { placeholder })}
      >
        {options.map((option) => (
          <Option
            key={option.value}
            value={option.value}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              {option.color ? <ColorDot color={option.color} /> : null}
              {option.label}
            </span>
          </Option>
        ))}
      </Select>
    </FormControl>
  )
}

export default SelectField
