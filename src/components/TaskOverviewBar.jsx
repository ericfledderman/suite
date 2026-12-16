import Box from '@mui/joy/Box'
import Button from '@mui/joy/Button'
import Stack from '@mui/joy/Stack'
import Typography from '@mui/joy/Typography'
import Card from './Card.jsx'
import ColorDot from './ColorDot.jsx'
import { formatDuration } from './formatDuration.js'

const icons = {
  planned: <span aria-hidden="true">☷</span>,
  tasks: <span aria-hidden="true">✓</span>,
  status: <span aria-hidden="true">◯</span>,
  sheets: <span aria-hidden="true">◷</span>,
  chart: <span aria-hidden="true">▥</span>,
}

function resolveSource(source, definition, context) {
  if (!source) return null
  if (source.property) return context.values?.[source.property]
  if (source.computed) return definition.computed?.[source.computed]?.calculate?.(context) ?? null
  if (source.relationship) return context.value?.[source.relationship] ?? []
  return null
}

function formatValue(value, format) {
  return format === 'duration' ? formatDuration(value) : value == null ? '' : String(value)
}

function metricText(item, definition, context) {
  const value = resolveSource(item.source, definition, context)
  const main = formatValue(value, item.format)
  if (!item.compare) return `${main}${item.suffix ? ` ${item.suffix}` : ''}`
  const compared = resolveSource(item.compare, definition, context)
  return `${main} / ${formatValue(compared, item.format)}${item.suffix ? ` ${item.suffix}` : ''}`
}

function OverviewItem({ item, definition, context, options, onChange }) {
  const value = item.kind === 'workflow' ? context.values?.[item.property] : null
  const text = item.kind === 'workflow' ? null : metricText(item, definition, context)
  return <Stack direction="row" alignItems="center" spacing={1} sx={{ flex: item.flex ?? 1, minWidth: 0, px: 1.5, py: 0.75 }}>
    <Box sx={{ color: item.color ?? 'text.primary', display: 'grid', placeItems: 'center', flex: '0 0 auto' }}>{icons[item.icon] ?? null}</Box>
    <Stack spacing={0.15} sx={{ minWidth: 0 }}>
      <Typography level="body-xs" sx={{ lineHeight: 1.15 }}>{item.title}</Typography>
      {item.kind === 'workflow' ? <Stack direction="row" spacing={0.25} sx={{ minWidth: 0, overflowX: 'auto' }}>
        {options.map((option) => <Button key={option.value} size="sm" variant={String(value) === String(option.value) ? 'soft' : 'plain'} color={String(value) === String(option.value) ? 'primary' : 'neutral'} onClick={() => onChange?.(item.property, option.value)} sx={{ py: 0, px: 0.75, whiteSpace: 'nowrap', minHeight: 24 }}>
          {option.color ? <ColorDot color={option.color} /> : null}{option.label}
        </Button>)}
      </Stack> : <Typography level="title-sm" sx={{ color: item.color ?? 'text.primary', whiteSpace: 'nowrap' }}>{text}</Typography>}
    </Stack>
  </Stack>
}

function TaskOverviewBar({ items = [], definition, context, optionsFor, onChange }) {
  if (!items.length) return null
  return <Card variant="outlined" sx={{ p: 0.5 }}>
    <Stack direction={{ xs: 'column', md: 'row' }} divider={<Box sx={{ borderTop: { xs: '1px solid', md: 0 }, borderLeft: { xs: 0, md: '1px solid' }, borderColor: 'divider', alignSelf: 'stretch' }} />}>
      {items.map((item) => <OverviewItem
        key={item.id}
        item={item}
        definition={definition}
        context={context}
        options={item.kind === 'workflow' ? optionsFor?.(item.property) ?? [] : []}
        onChange={onChange}
      />)}
    </Stack>
  </Card>
}

export default TaskOverviewBar
