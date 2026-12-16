import FormControl from '@mui/joy/FormControl'
import FormHelperText from '@mui/joy/FormHelperText'
import FormLabel from '@mui/joy/FormLabel'
import Input from '@mui/joy/Input'

/**
 * @param {{
 *   label: string,
 *   hideLabel?: boolean,
 *   placeholder?: string | null,
 *   helperText?: string | null,
 *   type?: string,
 *   variant?: 'plain' | 'outlined' | 'soft' | 'solid',
 *   required?: boolean,
 *   value?: string,
 *   onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void,
 *   minLength?: number,
 *   maxLength?: number,
 *   size?: 'sm' | 'md' | 'lg',
 * }} props
 */
function TextField({
  label,
  hideLabel,
  placeholder,
  helperText,
  type = 'text',
  variant,
  required,
  value,
  onChange,
  minLength,
  maxLength,
  size,
  sx,
}) {
  return (
    <FormControl required={required} sx={{ width: '100%' }}>
      <FormLabel
        sx={
          hideLabel
            ? {
                position: 'absolute',
                width: '1px',
                height: '1px',
                padding: 0,
                margin: '-1px',
                overflow: 'hidden',
                clip: 'rect(0, 0, 0, 0)',
                whiteSpace: 'nowrap',
                border: 0,
              }
            : undefined
        }
      >
        {label}
      </FormLabel>
      <Input
        placeholder={placeholder}
        type={type}
        variant={variant}
        size={size}
        sx={sx}
        value={value}
        onChange={onChange}
        slotProps={{ input: { minLength, maxLength } }}
      />
      {helperText == null ? null : <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  )
}

export default TextField
