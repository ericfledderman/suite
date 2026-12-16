import { useMemo, useState } from 'react'
import Button from '@mui/joy/Button'
import Checkbox from '@mui/joy/Checkbox'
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
import ColorDot from './ColorDot.jsx'

const bases = [
  { value: 'task', label: 'Task' },
  { value: 'project', label: 'Project' },
  { value: 'initiative', label: 'Initiative' },
]
const colors = ['gray', 'green', 'yellow', 'orange', 'red']

function TypeManager({ open, onClose, objectTypes, onObjectTypesChange, statuses, onStatusesChange, priorities, onPrioritiesChange }) {
  const [base, setBase] = useState('task')
  const [typeName, setTypeName] = useState('')
  const [workflow, setWorkflow] = useState([])
  const [statusName, setStatusName] = useState('')
  const [statusBase, setStatusBase] = useState('task')
  const [statusColor, setStatusColor] = useState('gray')
  const [statusComplete, setStatusComplete] = useState(false)
  const [priorityName, setPriorityName] = useState('')
  const [priorityColor, setPriorityColor] = useState('gray')
  const baseStatuses = useMemo(() => statuses.filter((status) => status.base === base), [statuses, base])

  const toggleWorkflow = (statusId, checked) => setWorkflow((current) => checked
    ? [...current, statusId]
    : current.filter((id) => id !== statusId))

  const createType = () => {
    const name = typeName.trim()
    if (!name || !workflow.length) return
    onObjectTypesChange([...objectTypes, { id: crypto.randomUUID(), base, name, statuses: workflow }])
    setTypeName('')
    setWorkflow([])
  }

  const createStatus = () => {
    const name = statusName.trim()
    if (!name) return
    onStatusesChange([...statuses, { id: crypto.randomUUID(), value: `custom-${crypto.randomUUID()}`, base: statusBase, label: name, color: statusColor, completed: statusComplete }])
    setStatusName('')
    setStatusComplete(false)
  }

  const createPriority = () => {
    const name = priorityName.trim()
    if (!name) return
    const value = Math.max(-1, ...priorities.map((priority) => Number(priority.value) || 0)) + 1
    onPrioritiesChange([...priorities, { value, label: name, color: priorityColor, custom: true }])
    setPriorityName('')
  }

  return <Modal open={open} onClose={onClose}>
    <ModalDialog sx={{ width: 'min(760px, calc(100vw - 32px))', maxHeight: 'calc(100vh - 32px)', overflowY: 'auto', gap: 2 }}>
      <Typography level="h3">Types, Statuses, and Priorities</Typography>
      <Tabs defaultValue={0}>
        <TabList>
          <Tab>Types</Tab><Tab>Statuses</Tab><Tab>Priorities</Tab>
        </TabList>
        <TabPanel value={0} sx={{ px: 0, py: 2 }}>
          <Stack spacing={1.5}>
            <Typography level="title-md">Create an Object Type</Typography>
            <Select value={base} onChange={(_, value) => { setBase(value); setWorkflow([]) }} aria-label="Object family">
              {bases.map((item) => <Option key={item.value} value={item.value}>{item.label}</Option>)}
            </Select>
            <Input value={typeName} onChange={(event) => setTypeName(event.target.value)} placeholder="Type Name" />
            <Typography level="title-sm">Workflow</Typography>
            <Stack spacing={0.75} sx={{ maxHeight: 180, overflowY: 'auto' }}>
              {baseStatuses.map((status) => <Checkbox key={status.id} label={<span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><ColorDot color={status.color} />{status.label}</span>} checked={workflow.includes(status.id)} onChange={(event) => toggleWorkflow(status.id, event.target.checked)} />)}
              {baseStatuses.length === 0 ? <Typography level="body-sm" sx={{ color: 'text.tertiary' }}>Create statuses for this object first.</Typography> : null}
            </Stack>
            <Button disabled={!typeName.trim() || workflow.length === 0} onClick={createType}>＋ Create Type</Button>
            <Stack spacing={0.5} divider={<div style={{ borderTop: '1px solid var(--joy-palette-divider)' }} />}>
              {objectTypes.map((type) => <Stack key={type.id} direction="row" justifyContent="space-between" sx={{ py: 0.75 }}>
                <Typography>{type.name}</Typography>
                <Typography level="body-sm" sx={{ color: 'text.tertiary' }}>{bases.find((item) => item.value === type.base)?.label} · {type.statuses.map((id) => statuses.find((status) => status.id === id)?.label).filter(Boolean).join(' → ')}</Typography>
              </Stack>)}
            </Stack>
          </Stack>
        </TabPanel>
        <TabPanel value={1} sx={{ px: 0, py: 2 }}>
          <Stack spacing={1.5}>
            <Typography level="title-md">Create a Status</Typography>
            <Select value={statusBase} onChange={(_, value) => setStatusBase(value)} aria-label="Status object family">
              {bases.map((item) => <Option key={item.value} value={item.value}>{item.label}</Option>)}
            </Select>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <Input value={statusName} onChange={(event) => setStatusName(event.target.value)} placeholder="Status Name" sx={{ flex: 1 }} />
              <Select value={statusColor} onChange={(_, value) => setStatusColor(value)} aria-label="Status color" sx={{ minWidth: 140 }}>
                {colors.map((color) => <Option key={color} value={color}>{color}</Option>)}
              </Select>
              <Button disabled={!statusName.trim()} onClick={createStatus}>＋ Add Status</Button>
            </Stack>
            {statusBase === 'task' ? <Checkbox label="Marks the task complete" checked={statusComplete} onChange={(event) => setStatusComplete(event.target.checked)} /> : null}
            <Stack spacing={0.5}>
              {statuses.map((status) => <Stack key={status.id} direction="row" spacing={1} alignItems="center"><ColorDot color={status.color} /><Typography>{status.label}</Typography><Typography level="body-xs" sx={{ color: 'text.tertiary' }}>{bases.find((item) => item.value === status.base)?.label}</Typography></Stack>)}
            </Stack>
          </Stack>
        </TabPanel>
        <TabPanel value={2} sx={{ px: 0, py: 2 }}>
          <Stack spacing={1.5}>
            <Typography level="title-md">Create a Priority</Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <Input value={priorityName} onChange={(event) => setPriorityName(event.target.value)} placeholder="Priority Name" sx={{ flex: 1 }} />
              <Select value={priorityColor} onChange={(_, value) => setPriorityColor(value)} aria-label="Priority color" sx={{ minWidth: 140 }}>
                {colors.map((color) => <Option key={color} value={color}>{color}</Option>)}
              </Select>
              <Button disabled={!priorityName.trim()} onClick={createPriority}>＋ Add Priority</Button>
            </Stack>
            <Stack spacing={0.5}>
              {priorities.map((priority) => <Stack key={priority.value} direction="row" spacing={1} alignItems="center"><ColorDot color={priority.color} /><Typography>{priority.label}</Typography></Stack>)}
            </Stack>
          </Stack>
        </TabPanel>
      </Tabs>
      <Stack direction="row" justifyContent="flex-end"><Button variant="outlined" onClick={onClose}>Done</Button></Stack>
    </ModalDialog>
  </Modal>
}

export default TypeManager
