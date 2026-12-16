import Box from '@mui/joy/Box'
import Button from '@mui/joy/Button'
import Checkbox from '@mui/joy/Checkbox'
import Dropdown from '@mui/joy/Dropdown'
import Menu from '@mui/joy/Menu'
import MenuButton from '@mui/joy/MenuButton'
import MenuItem from '@mui/joy/MenuItem'
import Stack from '@mui/joy/Stack'
import Typography from '@mui/joy/Typography'
import ColorDot from './ColorDot.jsx'
import { taskSortFields } from './taskViewModel.js'

function TaskSearchMenu({ prefs, onChange, statuses, priorities, onOpenSettings }) {
  const patch = (changes) => onChange({ ...prefs, ...changes })
  const toggleList = (key, value, options) => {
    const selected = prefs[key]?.length ? prefs[key] : options.map((option) => option.value)
    const next = selected.some((item) => String(item) === String(value))
      ? selected.filter((item) => String(item) !== String(value))
      : [...selected, value]
    patch({ [key]: next.length === options.length ? [] : next })
  }
  return <Dropdown>
    <MenuButton size="sm" variant="plain" aria-label="Search filters, grouping, and sorting" title="Search filters, grouping, and sorting" sx={{ px: 1 }}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4h14l-5.5 6v5l-3 1.5V10L3 4Z" /></svg>
    </MenuButton>
    <Menu placement="bottom-start" sx={{ minWidth: 570, p: 1.5 }}>
      <Stack direction="row" spacing={1.5} divider={<Box sx={{ borderLeft: '1px solid', borderColor: 'divider' }} />}>
        <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
          <Typography level="title-sm">Filters</Typography>
          <Button size="sm" variant="plain" sx={{ justifyContent: 'flex-start' }} onClick={() => patch({ includeCompleted: !prefs.includeCompleted })}>{prefs.includeCompleted ? '✓ Show completed' : 'Hide completed'}</Button>
          <Button size="sm" variant="plain" sx={{ justifyContent: 'flex-start' }} onClick={() => patch({ includeDeferred: !prefs.includeDeferred })}>{prefs.includeDeferred ? '✓ Show deferred' : 'Hide future deferred'}</Button>
          <MenuItem onClick={onOpenSettings}>Columns &amp; Advanced Filters…</MenuItem>
          <Box sx={{ maxHeight: 190, overflowY: 'auto' }}>
            {statuses.map((option) => <Checkbox key={option.value} size="sm" label={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><ColorDot color={option.color} />{option.label}</span>} checked={!prefs.statuses?.length || prefs.statuses.some((value) => String(value) === String(option.value))} onChange={() => toggleList('statuses', option.value, statuses)} sx={{ my: 0.25 }} />)}
            {priorities.map((option) => <Checkbox key={option.value} size="sm" label={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><ColorDot color={option.color} />{option.label}</span>} checked={!prefs.priorities?.length || prefs.priorities.some((value) => String(value) === String(option.value))} onChange={() => toggleList('priorities', option.value, priorities)} sx={{ my: 0.25 }} />)}
          </Box>
        </Stack>
        <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
          <Typography level="title-sm">Group By</Typography>
          {['project', 'status', 'priority', 'milestone', 'cycle'].map((field) => <MenuItem key={field} selected={prefs.groupBy === field} onClick={() => patch({ groupBy: prefs.groupBy === field ? '' : field })}>{field[0].toUpperCase() + field.slice(1)}</MenuItem>)}
        </Stack>
        <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
          <Typography level="title-sm">Sort By</Typography>
          {taskSortFields.map((field) => <MenuItem key={field.name} selected={prefs.sortField === field.name} onClick={() => patch({ sortField: field.name, sortDirection: prefs.sortField === field.name && prefs.sortDirection === 'asc' ? 'desc' : 'asc' })}>{field.title}{prefs.sortField === field.name ? (prefs.sortDirection === 'desc' ? ' ↓' : ' ↑') : ''}</MenuItem>)}
          <MenuItem onClick={() => patch({ sortField: '', sortDirection: 'asc' })}>Default Sort</MenuItem>
        </Stack>
      </Stack>
    </Menu>
  </Dropdown>
}

export default TaskSearchMenu
