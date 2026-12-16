import JoyCheckbox from '@mui/joy/Checkbox'

export default function Checkbox({ label, children, variant = 'outlined', ...props }) {
  return <JoyCheckbox label={label ?? children} variant={variant} {...props} />
}
