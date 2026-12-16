import Box from '@mui/joy/Box'
import Stack from '@mui/joy/Stack'
import Typography from '@mui/joy/Typography'
import { formatDuration } from './formatDuration.js'

function TimeSummary({ metrics, value, values }) {
  const context = { value: value ?? {}, values }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
        gap: 1.5,
      }}
    >
      {metrics.map(([key, metric]) => (
        <Stack
          key={key}
          spacing={0.5}
          sx={{ p: 1.5, borderRadius: 'sm', bgcolor: 'background.level1' }}
        >
          <Typography level="body-xs" sx={{ color: 'text.tertiary' }}>{metric.title}</Typography>
          <Typography level="title-md">{formatDuration(metric.calculate(context))}</Typography>
        </Stack>
      ))}
    </Box>
  )
}

export default TimeSummary
