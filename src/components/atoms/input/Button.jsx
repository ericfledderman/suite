import JoyButton from '@mui/joy/Button'

export default function Button ({ children, variant = 'solid', ...props }) {
  return (
    <JoyButton variant={variant} {...props}>
      {children}
    </JoyButton>
  )
}
