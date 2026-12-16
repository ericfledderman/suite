import Button from './Button.jsx'
import Card from './Card.jsx'
import ColorDot from './ColorDot.jsx'
import { Stack } from './atoms/index.jsx'

function StatusField({ options = [], value, onChange }) {
  if (!options.length) return null

  return (
    <Card variant="outlined" sx={{ p: 0.5 }}>
      <Stack direction="row" role="group" aria-label="Status" sx={{ width: '100%' }}>
        {options.map((option) => {
          const selected = String(option.value) === String(value)
          return <Button
            key={option.value}
            type="button"
            size="sm"
            variant={selected ? 'soft' : 'plain'}
            color={selected ? 'primary' : 'neutral'}
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            sx={{ flex: 1, minWidth: 0, borderRadius: 'sm' }}
          >
            <Stack direction="row" alignItems="center" spacing={0.75}>
              <ColorDot color={option.color} />
              <span>{option.label}</span>
            </Stack>
          </Button>
        })}
      </Stack>
    </Card>
  )
}

export default StatusField
