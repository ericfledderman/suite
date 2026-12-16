import FormControl from '@mui/joy/FormControl'
import Textarea from '@mui/joy/Textarea'

function MarkdownField({ label, value, onChange, required, placeholder }) {
  return (
    <FormControl required={required} sx={{ width: '100%', height: '100%' }}>
      <Textarea
        variant="plain"
        aria-label={label}
        placeholder={placeholder ?? ''}
        value={value}
        onChange={onChange}
        required={required}
        minRows={10}
        sx={{ width: '100%', height: '100%', minHeight: 0, resize: 'none', bgcolor: 'transparent', border: 0, borderRadius: 0, boxShadow: 'none', outline: 0, '&:focus-within': { border: 0, boxShadow: 'none', outline: 0 } }}
      />
    </FormControl>
  )
}

export default MarkdownField
