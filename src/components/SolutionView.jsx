import { useMemo, useState } from 'react'
import Button from '@mui/joy/Button'
import Card from './Card.jsx'
import Dropdown from '@mui/joy/Dropdown'
import FormView from './FormView.jsx'
import IconButton from '@mui/joy/IconButton'
import Input from '@mui/joy/Input'
import Menu from '@mui/joy/Menu'
import MenuButton from '@mui/joy/MenuButton'
import MenuItem from '@mui/joy/MenuItem'
import MoreIcon from './MoreIcon.jsx'
import Stack from '@mui/joy/Stack'
import TableView from './TableView.jsx'
import TypeManager from './TypeManager.jsx'
import Typography from '@mui/joy/Typography'
import AppLayout from '../layouts/AppLayout/index.jsx'
import Navigation from '../layouts/AppLayout/Navigation.jsx'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import { objectSchemas } from '../schema/objects/registry.js'
import useSolutionData from '../hooks/useSolutionData.js'
import { getFieldDefinition } from '../schema/types.js'
import { useAuth } from '../providers/AuthProvider.jsx'

const getId = (value) => value?.id ?? value

export default function SolutionView({ solution }) {
  const definitions = useMemo(() => ({ ...objectSchemas, ...solution.objects }), [solution])
  const data = useSolutionData(solution, definitions)
  const { user, signOut } = useAuth()
  const firstObject = solution.defaultObject ?? solution.contentAreas?.[0]?.object ?? Object.keys(solution.objects)[0]
  const [kind, setKind] = useState(firstObject)
  const [view, setView] = useState('table')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [navigationOpen, setNavigationOpen] = useState(true)
  const [activeCollection, setActiveCollection] = useState(null)
  const [editing, setEditing] = useState(null)
  const [typeManagerOpen, setTypeManagerOpen] = useState(false)
  const definition = definitions[kind]

  const relatedOptions = useMemo(() => Object.fromEntries(
    Object.entries(data.records).map(([name, rows]) => [name, rows.map((row) => ({ ...row, value: row.id, label: row.summary ?? row.title ?? row.name ?? row.label ?? name }))]),
  ), [data.records])

  const optionsFor = (params) => data.optionsFor(params)
  const rows = data.rowsFor(kind).filter((record) => {
    if (!query.trim()) return true
    const needle = query.trim().toLocaleLowerCase()
    return Object.values(record).some((value) => String(typeof value === 'object' && value !== null ? value.label ?? value.title ?? value.name ?? '' : value ?? '').toLocaleLowerCase().includes(needle))
  })

  function switchKind(next) {
    if (!definitions[next]) return
    setKind(next)
    setEditing(null)
    setView('table')
    setPage(0)
    setActiveCollection(null)
  }

  function beginNew() {
    const initial = Object.fromEntries(Object.entries(definition.properties ?? {}).flatMap(([name, property]) => {
      if (property.readOnly || ['id', 'created', 'creator', 'modified', 'modifier'].includes(name)) return []
      let value = typeof property.default === 'function' ? property.default() : property.default
      if (name === 'creator' || name === 'assignee') {
        const user = data.users.find((entry) => entry.current) ?? data.users[0]
        value = user?.id ?? user?.value ?? value
      }
      return [[name, value ?? (property.type === 'array' ? [] : '')]]
    }))
    setEditing({ id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()), _new: true, ...initial })
    setView('form')
  }

  function selectRecord(record) {
    const normalized = { ...record }
    for (const [name, property] of Object.entries(definition.properties ?? {})) {
      const field = getFieldDefinition(property)
      if (field.target && normalized[name] != null) normalized[name] = getId(normalized[name])
    }
    setEditing(normalized)
    setView('form')
  }

  function saveRecord(record) {
    data.save(kind, { ...record, id: editing?.id ?? record.id }, Boolean(editing?._new))
    setEditing(null)
    setView('table')
  }

  function addRelated(target, record) {
    const id = record.id ?? globalThis.crypto?.randomUUID?.() ?? String(Date.now())
    data.upsert(target, { ...record, id })
  }

  const collections = definition?.views?.collections ?? [{ id: 'all', title: `All ${definition?.title ?? 'Items'}` }]
  const selectedCollection = activeCollection ?? collections[0]?.id ?? 'all'

  return <>
    <AppLayout.Root navigationOpen={navigationOpen}>
      <AppLayout.Header>
        <IconButton size="sm" variant="plain" aria-label={navigationOpen ? 'Collapse navigation' : 'Expand navigation'} onClick={() => setNavigationOpen((open) => !open)}><MenuRoundedIcon /></IconButton>
        <Typography level="title-lg" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{solution.title}</Typography>
        <Stack direction="row" alignItems="center" spacing={0.25} sx={{ ml: 1, flexShrink: 0 }}>
          {solution.contentAreas?.map(({ object }) => <Button key={object} size="sm" variant={kind === object ? 'soft' : 'plain'} color={kind === object ? 'primary' : 'neutral'} onClick={() => switchKind(object)}>{definitions[object]?.title ?? object}</Button>)}
          {solution.overflow ? <Dropdown>
            <MenuButton slots={{ root: IconButton }} size="sm" variant="plain" aria-label="More solution areas"><MoreIcon /></MenuButton>
            <Menu placement="bottom-start">
              {solution.overflow.objects?.map((object) => <MenuItem key={object} selected={kind === object} onClick={() => switchKind(object)}>{definitions[object]?.title ?? object}</MenuItem>)}
              {solution.overflow.actions?.map((action) => <MenuItem key={action.id} onClick={() => action.id === 'types' && setTypeManagerOpen(true)}>{action.title}</MenuItem>)}
            </Menu>
          </Dropdown> : null}
        </Stack>
        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flex: 1, maxWidth: 520, mx: 'auto' }}>
          <Input type="search" size="sm" value={query} onChange={(event) => { setQuery(event.target.value); setPage(0) }} placeholder="Search..." aria-label={`Search ${definition.title}`} sx={{ flex: 1, minWidth: 120 }} />
        </Stack>
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ ml: 'auto' }}>
          {view === 'form' ? <IconButton size="sm" variant={sidebarOpen ? 'soft' : 'outlined'} aria-label={sidebarOpen ? 'Hide item sidebar' : 'Show item sidebar'} onClick={() => setSidebarOpen((open) => !open)}>▥</IconButton> : null}
          <Button size="sm" startDecorator={<span aria-hidden="true">＋</span>} onClick={beginNew}>New</Button>
          <Dropdown>
            <MenuButton size="sm" variant="plain">{user?.email ?? 'Account'}</MenuButton>
            <Menu placement="bottom-end">
              <MenuItem onClick={() => signOut()}>Sign Out</MenuItem>
            </Menu>
          </Dropdown>
        </Stack>
      </AppLayout.Header>
      <AppLayout.SideNav navigationOpen={navigationOpen}>
        <Navigation definition={definition} activeView={selectedCollection} onSelectView={setActiveCollection} open={navigationOpen} />
      </AppLayout.SideNav>
      <AppLayout.Main>
        <Stack spacing={2.5} sx={{ width: '100%', maxWidth: 1600, mx: 'auto' }}>
          {view === 'form' ? <FormView
            key={`${kind}:${editing?.id ?? 'new'}`}
            definition={definition}
            value={editing}
            defaults={solution.defaults?.[kind]}
            optionData={relatedOptions}
            optionsFor={optionsFor}
            onRelatedCreate={addRelated}
            sidebarOpen={sidebarOpen}
            onSidebarToggle={() => setSidebarOpen((open) => !open)}
            onSave={saveRecord}
            onCancel={() => { setEditing(null); setView('table') }}
          /> : <Card variant="outlined" sx={{ p: { xs: 1.5, sm: 2 } }}>
            <TableView definition={definition} rows={rows.slice(page * 25, (page + 1) * 25)} onRowClick={selectRecord} onAdd={beginNew} addLabel={`New ${definition.title}`} />
          </Card>}
        </Stack>
      </AppLayout.Main>
    </AppLayout.Root>
    {solution.settings?.objectTypes ? <TypeManager open={typeManagerOpen} onClose={() => setTypeManagerOpen(false)} objectTypes={data.objectTypes} onObjectTypesChange={data.setObjectTypes} statuses={data.statuses} onStatusesChange={data.setStatuses} priorities={data.priorities} onPrioritiesChange={data.setPriorities} /> : null}
  </>
}
