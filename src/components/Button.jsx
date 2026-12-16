import JoyButton from '@mui/joy/Button'

function Button({ children, variant = 'solid', ...props }) {
  return (
    <JoyButton variant={variant} {...props}>
      {children}
    </JoyButton>
  )
}

export default Button
