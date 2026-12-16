import { Card as JoyCard } from './atoms/index.jsx'

function Card({ children, variant = 'outlined', sx, ...props }) {
  return (
    <JoyCard
      variant={variant}
      sx={[{ width: '100%' }, ...(sx ? (Array.isArray(sx) ? sx : [sx]) : [])]}
      {...props}
    >
      {children}
    </JoyCard>
  )
}

export default Card
