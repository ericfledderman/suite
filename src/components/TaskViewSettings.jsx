import { useMemo } from 'react'
import Button from '@mui/joy/Button'
import Checkbox from '@mui/joy/Checkbox'
import IconButton from '@mui/joy/IconButton'
import Input from '@mui/joy/Input'
import Modal from '@mui/joy/Modal'
import ModalDialog from '@mui/joy/ModalDialog'
import Option from '@mui/joy/Option'
import Select from '@mui/joy/Select'
import Stack from '@mui/joy/Stack'
import Tab from '@mui/joy/Tab'
import TabList from '@mui/joy/TabList'
import TabPanel from '@mui/joy/TabPanel'
import Tabs from '@mui/joy/Tabs'
import Typography from '@mui/joy/Typography'
import { getFilterFields, taskSortFields } from './taskViewModel.js'

const operators = [
  ['is', 'is'], ['isNot', 'is not'], ['contains', 'contains'], ['doesNotContain', 'does not contain'],
  ['isEmpty', 'is empty'], ['isNotEmpty', 'is not empty'], ['isGreater', 'is greater than'],
  ['isAtLeast', 'is at least'], ['isLess', 'is less than'], ['isAtMost', 'is at most'],
  ['before', 'is before'], ['after', 'is after'], ['onOrBefore', 'is on or before'], ['onOrAfter', 'is on or after'],
]

function inputType(field) {
  if (field.format === 'date') return 'date'
  if (field.type === 'number') return 'number'
  return 'text'
}

function FilterValue({ field, value, onChange }) {
  if (field?.options?.length) {
    return <Select size="sm" value={value ?? ''} onChange={(_, next) => onChange(next)} placeholder="Value">
      {field.options.map((option) => <Option key={option.value} value={option.value}>{option.label}</Option>)}
    </Select>
  }
  return <Input size="sm" type={field ? inputType(field) : 'text'} value={value ?? ''} onChange={(event) => onChange(event.target.value)} placeholder="Value" />
}

function TaskViewSettings({ open, onClose, definition, config, onChange, searchPrefs, onSearchPrefsChange }) {
  const fields = useMemo(() => getFilterFields(definition), [definition])
  const update = (key, value) => onChange({ ...config, [key]: value })
  const patchRule = (index, changes) => update('filters', config.filters.map((rule, i) => i === index ? { ...rule, ...changes } : rule))
  const addRule = () => update('filters', [...config.filters, { field: fields[0]?.name ?? 'summary', operator: 'is', value: '' }])

  return <Modal open={open} onClose={onClose}>
    <ModalDialog layout="fullscreen" sx={{ maxWidth: 760, mx: 'auto', my: { xs: 0, sm: '6vh' }, borderRadius: { xs: 0, sm: 'md' }, gap: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography level="h3">View Settings</Typography>
        <IconButton variant="plain" onClick={onClose} aria-label="Close">×</IconButton>
      </Stack>
      <Tabs defaultValue={0} sx={{ minHeight: 0 }}>
        <TabList>
          <Tab>Columns</Tab><Tab>Sort</Tab><Tab>Filters</Tab>
        </TabList>
        <TabPanel value={0} sx={{ px: 0, py: 2 }}>
          <Typography level="title-sm" sx={{ mb: 1 }}>Show Columns</Typography>
          <Stack direction="row" flexWrap="wrap" useFlexGap spacing={2}>
            {Object.entries(definition.properties).filter(([key, p]) => key !== 'id' && !['created', 'creator', 'modified', 'modifier'].includes(key) && !p.readOnly && p.table !== false).map(([key, property]) => (
              <Checkbox key={key} label={property.title} checked={config.columns.includes(key)} onChange={(event) => update('columns', event.target.checked ? [...config.columns, key] : config.columns.filter((column) => column !== key))} />
            ))}
          </Stack>
        </TabPanel>
        <TabPanel value={1} sx={{ px: 0, py: 2 }}>
          <Stack spacing={1.25}>
            {config.sorts.map((rule, index) => <Stack key={`${index}-${rule.field}`} direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="center">
              <Typography level="body-sm" sx={{ width: 26 }}>{index + 1}.</Typography>
              <Select value={rule.field} onChange={(_, field) => update('sorts', config.sorts.map((item, i) => i === index ? { ...item, field } : item))} sx={{ flex: 1 }}>
                {taskSortFields.map((field) => <Option key={field.name} value={field.name}>{field.title}</Option>)}
              </Select>
              <Select value={rule.direction} onChange={(_, direction) => update('sorts', config.sorts.map((item, i) => i === index ? { ...item, direction } : item))} sx={{ minWidth: 145 }}>
                <Option value="asc">Ascending</Option><Option value="desc">Descending</Option>
              </Select>
              <Stack direction="row">
                <IconButton aria-label="Move sort up" disabled={index === 0} onClick={() => { const sorts = [...config.sorts]; [sorts[index - 1], sorts[index]] = [sorts[index], sorts[index - 1]]; update('sorts', sorts) }}>↑</IconButton>
                <IconButton aria-label="Move sort down" disabled={index === config.sorts.length - 1} onClick={() => { const sorts = [...config.sorts]; [sorts[index + 1], sorts[index]] = [sorts[index], sorts[index + 1]]; update('sorts', sorts) }}>↓</IconButton>
                <IconButton aria-label="Remove sort" onClick={() => update('sorts', config.sorts.filter((_, i) => i !== index))}>×</IconButton>
              </Stack>
            </Stack>)}
            <Button variant="soft" onClick={() => update('sorts', [...config.sorts, { field: 'summary', direction: 'asc' }])}>＋ Add Sort</Button>
          </Stack>
        </TabPanel>
        <TabPanel value={2} sx={{ px: 0, py: 2 }}>
          <Stack spacing={2}>
            <Checkbox label="Hide completed tasks" checked={!searchPrefs?.includeCompleted} onChange={(event) => onSearchPrefsChange?.({ ...searchPrefs, includeCompleted: !event.target.checked })} />
            <Checkbox label="Hide tasks deferred to a future date" checked={!searchPrefs?.includeDeferred} onChange={(event) => onSearchPrefsChange?.({ ...searchPrefs, includeDeferred: !event.target.checked })} />
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography level="body-sm">Match</Typography>
              <Select size="sm" value={config.filterLogic} onChange={(_, filterLogic) => update('filterLogic', filterLogic)}><Option value="all">all</Option><Option value="any">any</Option></Select>
              <Typography level="body-sm">of these rules</Typography>
            </Stack>
            {config.filters.map((rule, index) => {
              const field = fields.find((item) => item.name === rule.field)
              const numeric = field?.type === 'number'
              const date = field?.format === 'date'
              const usableOperators = operators.filter(([id]) => ['isEmpty', 'isNotEmpty', 'is', 'isNot', 'contains', 'doesNotContain'].includes(id) || (numeric && ['isGreater', 'isAtLeast', 'isLess', 'isAtMost'].includes(id)) || (date && ['before', 'after', 'onOrBefore', 'onOrAfter'].includes(id)))
              const takesValue = !['isEmpty', 'isNotEmpty'].includes(rule.operator)
              return <Stack key={index} direction={{ xs: 'column', md: 'row' }} spacing={1} alignItems="center">
                <Select value={rule.field} onChange={(_, fieldName) => patchRule(index, { field: fieldName, value: '' })} sx={{ flex: 1 }}>{fields.map((item) => <Option key={item.name} value={item.name}>{item.title}</Option>)}</Select>
                <Select value={rule.operator} onChange={(_, operator) => patchRule(index, { operator })} sx={{ flex: 1 }}>{usableOperators.map(([id, title]) => <Option key={id} value={id}>{title}</Option>)}</Select>
                {takesValue ? <FilterValue field={field} value={rule.value} onChange={(value) => patchRule(index, { value })} /> : null}
                <IconButton aria-label="Remove filter" onClick={() => update('filters', config.filters.filter((_, i) => i !== index))}>×</IconButton>
              </Stack>
            })}
            <Button variant="soft" onClick={addRule}>＋ Add Filter</Button>
          </Stack>
        </TabPanel>
      </Tabs>
      <Stack direction="row" justifyContent="flex-end" sx={{ mt: 'auto' }}><Button variant="outlined" onClick={onClose}>Done</Button></Stack>
    </ModalDialog>
  </Modal>
}

export default TaskViewSettings
