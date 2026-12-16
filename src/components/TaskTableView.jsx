import { useEffect, useMemo, useState } from 'react'
import Box from '@mui/joy/Box'
import Button from '@mui/joy/Button'
import IconButton from '@mui/joy/IconButton'
import Input from '@mui/joy/Input'
import Stack from '@mui/joy/Stack'
import ToggleButtonGroup from '@mui/joy/ToggleButtonGroup'
import Typography from '@mui/joy/Typography'
import Card from './Card.jsx'
import TableView from './TableView.jsx'
import TaskViewSettings from './TaskViewSettings.jsx'
import ViewIcon from './ViewIcon.jsx'
import { builtInTaskViews, createDefaultTaskView, defaultTaskSearchPrefs, normalizeTaskSearchPrefs, readSavedTaskViews, sortTasks, taskPassesView, taskViewStorageKey } from './taskViewModel.js'

const viewModes = [
  ['list', 'List (Table)'], ['board', 'Board (Kanban)'], ['timeline', 'Timeline (Gantt)'],
  ['calendar', 'Calendar'], ['map', 'Map (Geographical)'], ['charts', 'Charts'],
  ['pivot', 'Pivot Table'], ['cohort', 'Cohort'],
]

function TaskTableView({ definition, rows, onSelect, page = 0, pageSize = 4, onPageChange, onVisibleCountChange, searchPrefs, onSearchPrefsChange, query = '', onQueryChange, settingsOpen, onSettingsClose, activeView = 'inbox', onActiveViewChange }) {
  const defaults = useMemo(() => createDefaultTaskView(definition), [definition])
  const activeId = activeView
  const [savedViews, setSavedViews] = useState(() => readSavedTaskViews())
  const [customConfigs, setCustomConfigs] = useState(() => Object.fromEntries(readSavedTaskViews().map((view) => [view.id, view.config])))
  const [builtInConfigs, setBuiltInConfigs] = useState(() => Object.fromEntries(builtInTaskViews.map((view) => [view.id, createDefaultTaskView(definition)])))
  const [viewMode, setViewMode] = useState('list')
  const [newViewName, setNewViewName] = useState(null)
  const activeSaved = savedViews.find((view) => view.id === activeId)
  const config = activeSaved ? (customConfigs[activeId] ?? activeSaved.config) : (builtInConfigs[activeId] ?? defaults)
  const baseConfig = activeSaved?.config ?? defaults
  const basePrefs = normalizeTaskSearchPrefs(activeSaved?.searchPrefs ?? defaultTaskSearchPrefs)
  const hasViewChanges = JSON.stringify(config) !== JSON.stringify(baseConfig) ||
    JSON.stringify(normalizeTaskSearchPrefs(searchPrefs)) !== JSON.stringify(basePrefs) ||
    viewMode !== (activeSaved?.viewMode ?? 'list') || query !== (activeSaved?.query ?? '')

  useEffect(() => {
    localStorage.setItem(taskViewStorageKey, JSON.stringify(savedViews.map((view) => ({ ...view, config: customConfigs[view.id] ?? view.config }))))
  }, [savedViews, customConfigs])

  const effectiveConfig = useMemo(() => ({ ...config, hideCompleted: !searchPrefs?.includeCompleted, hideDeferred: !searchPrefs?.includeDeferred }), [config, searchPrefs])
  const visibleRows = useMemo(() => {
    const activeSorts = searchPrefs?.sortField ? [{ field: searchPrefs.sortField, direction: searchPrefs.sortDirection ?? 'asc' }] : config.sorts
    return sortTasks(rows.filter((row) => taskPassesView(row, activeId, effectiveConfig) &&
      (!searchPrefs?.statuses?.length || searchPrefs.statuses.includes(row.status)) &&
      (!searchPrefs?.priorities?.length || searchPrefs.priorities.map(String).includes(String(row.priority)))), activeSorts)
  }, [rows, activeId, effectiveConfig, config.sorts, searchPrefs])
  const pageRows = visibleRows.slice(page * pageSize, (page + 1) * pageSize)
  const groupedRows = useMemo(() => {
    const field = searchPrefs?.groupBy
    if (!field) return []
    const groups = new Map()
    for (const row of pageRows) {
      const raw = row[field]
      const key = raw == null || raw === '' ? 'No value' : (typeof raw === 'object' ? raw.label ?? raw.title ?? raw.name ?? String(raw.id ?? '') : String(raw))
      groups.set(key, [...(groups.get(key) ?? []), row])
    }
    return [...groups.entries()]
  }, [pageRows, searchPrefs?.groupBy])
  useEffect(() => { onVisibleCountChange?.(visibleRows.length) }, [visibleRows.length, onVisibleCountChange])
  useEffect(() => {
    const lastPage = Math.max(0, Math.ceil(visibleRows.length / pageSize) - 1)
    if (page > lastPage) onPageChange?.(lastPage)
  }, [visibleRows.length, page, pageSize, onPageChange])
  const updateConfig = (next) => {
    if (activeSaved) setCustomConfigs((current) => ({ ...current, [activeId]: next }))
    else setBuiltInConfigs((current) => ({ ...current, [activeId]: next }))
  }

  const saveView = (name) => {
    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setSavedViews((current) => [...current, { id, name, config: structuredClone(config), viewMode, searchPrefs: { ...searchPrefs }, query }])
    setCustomConfigs((current) => ({ ...current, [id]: config }))
    onActiveViewChange?.(id)
    setNewViewName(null)
  }

  return <Stack spacing={2} sx={{ width: '100%', maxWidth: 1440 }}>
    <Card variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, gap: 1.5 }}>
      <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'stretch', md: 'center' }} justifyContent="space-between" spacing={1.5}>
        <Stack direction="row" alignItems="center" flexWrap="wrap" useFlexGap spacing={0.75}>
          {savedViews.map((view) => <Stack key={view.id} direction="row" alignItems="center" spacing={0.25}>
            <Button size="sm" variant={activeId === view.id ? 'soft' : 'plain'} color={activeId === view.id ? 'primary' : 'neutral'} onClick={() => { onActiveViewChange?.(view.id); setViewMode(view.viewMode ?? 'list'); onSearchPrefsChange?.(view.searchPrefs ?? {}); onQueryChange?.(view.query ?? ''); onPageChange?.(0) }}>{view.name}</Button>
            <IconButton size="sm" variant="plain" aria-label={`Delete ${view.name} view`} onClick={() => { setSavedViews((current) => current.filter((item) => item.id !== view.id)); setCustomConfigs((current) => { const next = { ...current }; delete next[view.id]; return next }); if (activeId === view.id) onActiveViewChange?.('inbox') }}>×</IconButton>
          </Stack>)}
          {newViewName === null ? <IconButton size="sm" variant="plain" aria-label="Add saved view" title={hasViewChanges ? 'Save current configuration as a view' : 'Change the view settings to enable saving'} disabled={!hasViewChanges} onClick={() => setNewViewName('')} sx={{ fontSize: 18 }}>＋</IconButton> : <Input autoFocus size="sm" value={newViewName} placeholder="View Name" aria-label="New view name" sx={{ width: 150 }} onChange={(event) => setNewViewName(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && newViewName.trim()) saveView(newViewName.trim()); if (event.key === 'Escape') setNewViewName(null) }} endDecorator={<IconButton size="sm" variant="plain" aria-label="Save view name" disabled={!newViewName.trim()} onClick={() => newViewName.trim() && saveView(newViewName.trim())}>↵</IconButton>} />}
        </Stack>
      <Stack direction="row" spacing={1} justifyContent="flex-end">
          <ToggleButtonGroup
            exclusive
            value={viewMode}
            onChange={(_, next) => { if (next) setViewMode(next) }}
            size="sm"
            variant="outlined"
            aria-label="Task views"
            sx={{ p: 0.25, borderRadius: 'md', bgcolor: 'background.level1' }}
          >
            {viewModes.map(([id, label]) => <IconButton key={id} value={id} aria-label={label} title={label}><ViewIcon type={id} /></IconButton>)}
          </ToggleButtonGroup>
        </Stack>
      </Stack>
    </Card>
    <Card variant="outlined" sx={{ p: { xs: 1.5, sm: 2 } }}>
      <Box sx={{ width: '100%' }}>
      {viewMode === 'list' ? (searchPrefs?.groupBy ? <Stack spacing={1.5}>{groupedRows.map(([label, group]) => <Stack key={label} spacing={0.5}><Typography level="title-sm">{label}</Typography><TableView definition={definition} rows={group} visibleColumns={config.columns} onRowClick={onSelect} /></Stack>)}</Stack> : <TableView definition={definition} rows={pageRows} visibleColumns={config.columns} onRowClick={onSelect} />) : (
        <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 240 }}>
          <Typography level="title-md">{viewModes.find(([id]) => id === viewMode)?.[1]} View</Typography>
          <Typography level="body-sm" sx={{ color: 'text.tertiary' }}>This view is ready to be built next.</Typography>
        </Stack>
      )}
      </Box>
    </Card>
    <TaskViewSettings open={settingsOpen} onClose={onSettingsClose} definition={definition} config={config} onChange={updateConfig} searchPrefs={searchPrefs} onSearchPrefsChange={onSearchPrefsChange} />
  </Stack>
}

export default TaskTableView
