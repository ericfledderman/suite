import { useEffect, useState } from 'react'
import Button from './Button.jsx'
import Box from '@mui/joy/Box'
import Badge from '@mui/joy/Badge'
import Breadcrumbs from '@mui/joy/Breadcrumbs'
import Card from './Card.jsx'
import Modal from '@mui/joy/Modal'
import ModalDialog from '@mui/joy/ModalDialog'
import Option from '@mui/joy/Option'
import DateField from './DateField.jsx'
import DurationField from './DurationField.jsx'
import FormControl from '@mui/joy/FormControl'
import FormLabel from '@mui/joy/FormLabel'
import Stack from '@mui/joy/Stack'
import Select from '@mui/joy/Select'
import SelectField from './SelectField.jsx'
import TabView from './TabView.jsx'
import Typography from '@mui/joy/Typography'
import Tooltip from '@mui/joy/Tooltip'
import IconButton from '@mui/joy/IconButton'
import MarkdownField from './MarkdownField.jsx'
import TextField from './TextField.jsx'
import TableView from './TableView.jsx'
import TimeSummary from './TimeSummary.jsx'
import ReadOnlyFields from './ReadOnlyFields.jsx'
import ReadOnlyValue from './ReadOnlyValue.jsx'
import MoreIcon from './MoreIcon.jsx'
import SaveIcon from './SaveIcon.jsx'
import RelationField from './RelationField.jsx'
import FieldTooltip from './FieldTooltip.jsx'
import RelationshipIcon from './RelationshipIcon.jsx'
import StatusField from './StatusField.jsx'
import { getFieldDefinition } from '../schema/types.js'
import { getObjectSchema } from '../schema/objects/registry.js'

const auditOrder = ['id', 'modified', 'modifier', 'created', 'creator']
const emptyDefaults = Object.freeze({})

function getRecordName(record, definition) {
  const name = record?.summary ?? record?.title ?? record?.name
  if (name) return name
  return record?._new || !record?.id ? `New ${definition.title}` : definition.title
}

function BreadcrumbValue({ name, onClick }) {
  const label = <Box component="span" sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</Box>
  const content = onClick
    ? <Button type="button" size="sm" variant="plain" color="neutral" onClick={onClick} sx={{ minWidth: 0, maxWidth: 240, overflow: 'hidden' }}>{label}</Button>
    : <Typography level="body-sm" sx={{ minWidth: 0, maxWidth: 240, overflow: 'hidden' }}>{label}</Typography>

  return <Tooltip title={name} placement="bottom-start" enterDelay={750} enterNextDelay={750}>{content}</Tooltip>
}

function getRelationships(definition, value) {
  return Object.fromEntries(
    Object.entries(definition.relationships ?? {})
      .filter(([, relationship]) => ['many', 'one-to-many'].includes(relationship.cardinality))
      .map(([name]) => [name, value?.[name] ?? []]),
  )
}

function getEditableProperties(definition) {
  return Object.entries(definition.properties).filter(([, property]) => !property.readOnly)
}

function getInitialValues(definition, value, defaults = {}) {
  return Object.fromEntries(
    getEditableProperties(definition).map(([name, property]) => {
      if (value && Object.hasOwn(value, name)) return [name, value[name]]
      if (Object.hasOwn(defaults, name)) return [name, defaults[name]]
      if (name === 'assignee') return [name, value?.creator?.id ?? value?.creator ?? defaults.creator ?? property.default ?? '']
      const initial = typeof property.default === 'function' ? property.default() : property.default
      return [name, initial ?? (property.type === 'array' ? [] : '')]
    }),
  )
}

function FormView({ definition, value = null, defaults = emptyDefaults, onSave, onCancel, onRelatedCreate, optionData = {}, optionsFor, overviewItems = [], sidebarOpen = false, onSidebarToggle }) {
  const [values, setValues] = useState(() => getInitialValues(definition, value, defaults))
  const [relations, setRelations] = useState(() => getRelationships(definition, value))
  const [adding, setAdding] = useState(null)
  const [localOptions, setLocalOptions] = useState({})
  const [relationshipView, setRelationshipView] = useState(null)
  const [drilling, setDrilling] = useState(null)
  const [sidebarTab, setSidebarTab] = useState('activity')
  const [comments, setComments] = useState(() => value?.comments ?? [])
  const [activity, setActivity] = useState(() => value?.activity ?? [])
  const [commentDraft, setCommentDraft] = useState('')
  const [attaching, setAttaching] = useState(null)
  const [attachValue, setAttachValue] = useState('')
  const properties = getEditableProperties(definition)
  const auditProperties = auditOrder
    .map((name) => [name, definition.properties[name]])
    .filter(([, property]) => property?.readOnly)
  const primaryProperties = properties.filter(([, property]) => property.primary || property.name)
  const fullPrimaryProperties = primaryProperties.filter(([, property]) => property.layout === 'full')
  const cascadeProperties = primaryProperties.filter(([, property]) => property.layout === 'cascade')
  const dateRowProperties = primaryProperties.filter(([, property]) => property.layout === 'date-row')
  const compactPrimaryProperties = primaryProperties.filter(
    ([, property]) => !['full', 'cascade', 'date-row'].includes(property.layout),
  )
  const descriptionProperty = properties.find(([name]) => name === 'description')
  const tabProperties = properties.filter(
    ([name, property]) => name !== 'description' && !property.primary && property.layout !== 'toolbar',
  )

  useEffect(() => {
    setValues(getInitialValues(definition, value, defaults))
    setRelations(getRelationships(definition, value))
    setComments(value?.comments ?? [])
    setActivity(value?.activity ?? [])
  }, [definition, value, defaults])

  function updateValue(name, nextValue) {
    if (values[name] !== nextValue) {
      const property = definition.properties[name]
      const format = (entry) => entry == null || entry === '' ? '—' : typeof entry === 'object' ? entry.label ?? entry.title ?? entry.name ?? JSON.stringify(entry) : String(entry)
      setActivity((current) => [...current, {
        id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
        field: property?.title ?? name,
        before: format(values[name]),
        after: format(nextValue),
        at: new Date().toISOString(),
      }])
    }
    setValues((current) => {
      const next = { ...current, [name]: nextValue }
      for (const [propertyName, property] of properties) {
        if (property.dependsOn?.includes(name)) {
          const nextOptions = propertyName === 'status'
            ? optionsFor?.({ name: propertyName, source: getFieldDefinition(property).optionSource, values: next, value, object: definition.title.toLowerCase() }) ?? property.options ?? []
            : []
          next[propertyName] = nextOptions[0]?.value ?? ''
        }
      }
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    const submitted = Object.fromEntries(
      properties.map(([name, property]) => {
        const current = values[name]
        const next = typeof current === 'string' ? current.trim() : current
        return [name, property.nullable && next === '' ? null : next]
      }),
    )
    onSave?.({ ...value, ...submitted, ...relations, comments, activity })
  }

  function handleCancel() {
    setValues(getInitialValues(definition, value, defaults))
    onCancel?.()
  }

  function getComputedValue(computed) {
    if (computed.aggregation !== 'earliest' || !computed.from) return ''
    const [relationship, property] = computed.from.split('.')
    return (relations[relationship] ?? [])
      .map((record) => record[property])
      .filter(Boolean)
      .sort((first, second) => new Date(first) - new Date(second))[0] ?? ''
  }

  const dateRowFields = [
    ...dateRowProperties.map((entry) => ({
      kind: 'property',
      entry,
      order: entry[1].layoutOrder ?? 0,
    })),
    ...Object.entries(definition.computed ?? {})
      .filter(([, computed]) => computed.layout === 'date-row')
      .map(([name, computed]) => ({ kind: 'computed', name, computed, order: computed.layoutOrder ?? 0 })),
  ].sort((first, second) => first.order - second.order)

  function renderProperty([name, property]) {
    const field = getFieldDefinition(property)
    const Component = field.component
    const fieldValue = values[name] ?? (property.type === 'array' ? [] : '')
    const options =
      optionsFor?.({ name, source: field.optionSource, values, value, object: definition.title.toLowerCase() }) ??
      optionData[name] ??
      field.options ??
      []
    if (name === 'assignee' && options.length <= 1) return null
    const relationOptions = [...options, ...(localOptions[name] ?? [])]
    const projectChoices = field.target === 'cycle'
      ? optionsFor?.({
          name: 'project',
          source: definition.properties.project
            ? getFieldDefinition(definition.properties.project).optionSource
            : null,
          values,
          value,
          object: definition.title.toLowerCase(),
        }) ?? optionData.project ?? []
      : []
    const selectedProject = Array.isArray(projectChoices)
      ? [...projectChoices, ...(localOptions.project ?? [])].find((option) => (option.value ?? option.id) === values.project)
      : null
    const projectTeam = selectedProject?.team ?? selectedProject?.team_id
    const relationDisabled =
      field.dependsOn.some((dependency) => !values[dependency]) ||
      (field.target === 'cycle' && (projectTeam == null || projectTeam === ''))
    const onChange = (event, nextValue) => {
      updateValue(
        name,
        nextValue ?? (property.type === 'boolean' || property.type === 'sync'
          ? event.target.checked
          : event.target.value),
      )
    }

    if (
      Component === TextField ||
      Component === DateField ||
      Component === DurationField ||
      Component === MarkdownField ||
      Component === SelectField ||
      Component === RelationField
    ) {
      return (
        <FieldTooltip key={name} description={property.description}>
        <Component
          label={property.title}
          hideLabel={property.name}
          placeholder={property.name ? `${property.title}...` : property.placeholder ?? null}
          size={property.name ? 'lg' : undefined}
          sx={property.name ? {
            bgcolor: 'background.level1',
            borderRadius: 0,
            borderBottom: '1px solid var(--joy-palette-neutral-outlinedBorder)',
            '&:focus-within': { borderBottomColor: 'var(--joy-palette-primary-500)' },
            '& input': { fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.2, px: 0 },
            '& input::placeholder': { color: 'text.tertiary', opacity: 1 },
          } : undefined}
          helperText={property.helperText ?? null}
          required={property.required}
          minLength={property.minLength}
          maxLength={property.maxLength}
          min={property.min}
          max={property.max}
          value={fieldValue}
          onChange={onChange}
          format={field.format}
          formatOptions={field.formatOptions}
          options={relationOptions}
          multiple={field.multiple}
          relationTitle={getObjectSchema(field.target)?.title ?? 'Project'}
          allowCreate={field.allowCreate}
          disabled={relationDisabled}
          onCreate={(typed) => {
            const targetSchema = getObjectSchema(field.target)
            if (!targetSchema) return
            const creationDefaults = { title: typed }
            if (field.target === 'milestone') creationDefaults.project = values.project
            if (field.target === 'cycle') {
              creationDefaults.team = projectTeam?.id ?? projectTeam?.value ?? projectTeam ?? ''
            }
            setAdding({ fieldName: name, definition: targetSchema, defaults: creationDefaults })
          }}
          {...field.props}
        />
        </FieldTooltip>
      )
    }

    return (
      <FieldTooltip key={name} description={property.description}>
      <FormControl required={property.required}>
        <FormLabel>{property.title}</FormLabel>
        <Component
          {...field.props}
          {...(property.type === 'boolean' || property.type === 'sync'
            ? { checked: Boolean(fieldValue) }
            : { value: fieldValue })}
          onChange={onChange}
        />
      </FormControl>
      </FieldTooltip>
    )
  }

  const descriptionTabs = []
  if (descriptionProperty) {
    descriptionTabs.push({
      value: 'description',
      label: 'Description',
      content: renderProperty(descriptionProperty),
    })
  }

  const relationshipPanels = Object.entries(definition.relationships ?? {})
    .filter(([, relationship]) => ['many', 'one-to-many'].includes(relationship.cardinality))
    .sort(([, first], [, second]) => (first.title ?? first.target).localeCompare(second.title ?? second.target))
    .map(([name, relationship]) => {
      const label = relationship.title ?? `${relationship.target}s`
      const relatedSchema = getObjectSchema(relationship.target)
      const available = optionsFor?.({
        name,
        source: { relation: relationship.target },
        values,
        value,
        object: definition.title.toLowerCase(),
      }) ?? optionData[name] ?? optionData[relationship.target] ?? []
      const attached = new Set((relations[name] ?? []).map((record) => String(record.id ?? record.value ?? '')))
      const attachOptions = (Array.isArray(available) ? available : []).filter(
        (record) => !attached.has(String(record.id ?? record.value ?? '')) &&
          !(relationship.target === 'task' && String(record.id ?? record.value ?? '') === String(value?.id ?? '')),
      )
      return {
        value: `relationship:${name}`,
        name,
        label,
        content: relatedSchema ? (
          <TableView
            definition={relatedSchema}
            rows={relations[name] ?? []}
            onRowClick={(record) => setDrilling({ name, label, definition: relatedSchema, record })}
          />
        ) : (
          <Typography level="body-sm" sx={{ color: 'text.tertiary' }}>
            Schema unavailable for {relationship.target}.
          </Typography>
        ),
        relatedSchema,
        attachOptions,
      }
    })

  const relationshipBar = relationshipPanels.length > 0 ? <Card variant="outlined" sx={{ p: 1, overflowX: 'auto' }}>
    <Stack direction="row" role="group" aria-label="Related records" spacing={0.75} sx={{ minWidth: 'max-content' }}>
      {relationshipPanels.map((panel) => {
        const selected = relationshipView === panel.value
        const count = (relations[panel.name] ?? []).length
        return <Button
          key={panel.value}
          type="button"
          size="sm"
          variant={selected ? 'soft' : 'plain'}
          color={selected ? 'primary' : 'neutral'}
          aria-pressed={selected}
          onClick={() => {
            setRelationshipView(panel.value)
          }}
          sx={{ borderRadius: 'md', px: 1.25 }}
        >
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <RelationshipIcon name={panel.label} />
            <span>{panel.label}</span>
            <Badge badgeContent={count} invisible={count === 0} size="sm" color={selected ? 'primary' : 'neutral'} variant={selected ? 'soft' : 'outlined'} />
          </Stack>
        </Button>
      })}
    </Stack>
  </Card> : null

  const propertyGroups = new Map()
  for (const property of tabProperties) {
    const group = property[1].tab ?? 'Details'
    propertyGroups.set(group, [...(propertyGroups.get(group) ?? []), property])
  }

  const propertyTabs = []
  for (const [label, group] of [...propertyGroups].sort(([first], [second]) => first.localeCompare(second))) {
    const metrics = Object.entries(definition.computed ?? {}).filter(
      ([, computed]) => computed.tab === label,
    )
    const computedValues = metrics.filter(([, computed]) => computed.readOnly)
    const timeMetrics = metrics.filter(([, computed]) => !computed.readOnly)
    propertyTabs.push({
      value: `properties:${label}`,
      label,
      content: (
        <Stack spacing={2.5} sx={{ height: '100%' }}>
          {group.map(renderProperty)}
          {computedValues.map(([name, computed]) => <ReadOnlyValue key={name} label={computed.title ?? name} value={getComputedValue(computed)} format={computed.format ?? 'text'} />)}
          {timeMetrics.length > 0 ? <TimeSummary metrics={timeMetrics} value={value} values={values} /> : null}
        </Stack>
      ),
    })
  }

  const auditTabs = value && !value._new && auditProperties.length > 0
    ? [{
        value: 'audit',
        label: '…',
        icon: <MoreIcon />,
        ariaLabel: 'Read-only fields',
        content: <ReadOnlyFields properties={auditProperties} value={value} />,
      }]
    : []

  const tabs = [...descriptionTabs, ...propertyTabs, ...auditTabs]

  const isValid = properties.every(([name, property]) => {
    const fieldValue = values[name]
    const empty = fieldValue == null || fieldValue === '' || (Array.isArray(fieldValue) && fieldValue.length === 0)
    if (property.required && empty) return false
    if (typeof fieldValue === 'string' && fieldValue !== '') {
      if (property.minLength != null && fieldValue.trim().length < property.minLength) return false
      if (property.maxLength != null && fieldValue.length > property.maxLength) return false
    }
    if (typeof fieldValue === 'number') {
      if (property.min != null && fieldValue < property.min) return false
      if (property.max != null && fieldValue > property.max) return false
    }
    return true
  })

  if (drilling) {
    const childTitle = getRecordName(drilling.record, drilling.definition)
    const parentTitle = getRecordName(value, definition)
    return <Stack spacing={2.5} sx={{ width: '100%', maxWidth: 1440 }}>
      <Breadcrumbs aria-label="Object location" separator="/" sx={{ px: 1 }}>
        <BreadcrumbValue name={parentTitle} onClick={() => setDrilling(null)} />
        <Typography level="body-sm" color="neutral">{drilling.label}</Typography>
        <BreadcrumbValue name={childTitle} />
      </Breadcrumbs>
      <FormView
        key={`${drilling.definition.title}:${drilling.record.id}`}
        definition={drilling.definition}
        value={drilling.record}
        defaults={defaults}
        optionData={optionData}
        optionsFor={optionsFor}
        onRelatedCreate={onRelatedCreate}
        sidebarOpen={sidebarOpen}
        onSidebarToggle={onSidebarToggle}
        onSave={(updated) => {
          setRelations((current) => ({
            ...current,
            [drilling.name]: (current[drilling.name] ?? []).map((record) =>
              String(record.id) === String(updated.id) ? updated : record,
            ),
          }))
          setDrilling(null)
        }}
        onCancel={() => setDrilling(null)}
      />
    </Stack>
  }

  const relatedViewPanel = relationshipPanels.find((panel) => panel.value === relationshipView)
  const statusProperty = definition.properties.status
  const statusOptions = statusProperty
    ? optionsFor?.({
        name: 'status',
        source: getFieldDefinition(statusProperty).optionSource,
        values,
        value,
        object: definition.title.toLowerCase(),
      }) ?? statusProperty.options ?? []
    : []

  return (
    <>
      {relatedViewPanel ? <Stack spacing={2.5} sx={{ width: '100%', maxWidth: 1440 }}>
        <Breadcrumbs aria-label="Object location" separator="/" sx={{ px: 1 }}>
          <BreadcrumbValue name={getRecordName(value, definition)} onClick={() => setRelationshipView(null)} />
          <Typography level="body-sm">{relatedViewPanel.label}</Typography>
        </Breadcrumbs>
        <Card variant="outlined" sx={{ p: { xs: 2, sm: 3 }, gap: 2 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
            <Typography level="title-lg">{relatedViewPanel.label}</Typography>
            <Stack direction="row" spacing={0.5}>
              <Button type="button" size="sm" variant="outlined" onClick={() => {
                const relationship = definition.relationships[relatedViewPanel.name]
                const childDefaults = {}
                if (relationship.target === 'milestone') childDefaults.project = value?.id ?? ''
                if (relationship.target === 'task' && definition.title === 'Project') childDefaults.project = value?.id ?? ''
                if (relationship.target === 'project' && definition.title === 'Initiative') childDefaults.initiative = value?.id ?? ''
                if (relationship.target === 'cycle' && definition.title === 'Team') childDefaults.team = value?.id ?? ''
                setAdding({ name: relatedViewPanel.name, definition: relatedViewPanel.relatedSchema, defaults: childDefaults })
              }}><span aria-hidden="true" style={{ fontSize: '1.2em', lineHeight: 0 }}>＋</span>New</Button>
              <Button type="button" size="sm" variant="plain" color="neutral" onClick={() => { setAttachValue(''); setAttaching(relatedViewPanel) }}>Attach</Button>
            </Stack>
          </Stack>
          {relatedViewPanel.content}
        </Card>
      </Stack> : <>
        <Stack component="form" spacing={2.5} sx={{ width: '100%', maxWidth: 1440 }} onSubmit={handleSubmit}>
          <Box sx={{ display: 'grid', gridTemplateColumns: sidebarOpen ? { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(320px, 1fr)' } : 'minmax(0, 1fr)', alignItems: 'stretch', gap: 3 }}>
            <Card variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, gap: 2.5, minWidth: 0 }}>
              <Stack spacing={2.5} sx={{ minWidth: 0 }}>
                {fullPrimaryProperties.length > 0 ? <Stack direction="row" alignItems="center" spacing={1}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>{fullPrimaryProperties.map(renderProperty)}</Box>
                  {definition.properties.favorite ? <FieldTooltip description={definition.properties.favorite.description}><IconButton type="button" size="lg" variant="plain" color={values.favorite ? 'warning' : 'neutral'} aria-label={values.favorite ? 'Remove from favorites' : 'Add to favorites'} onClick={() => updateValue('favorite', !values.favorite)} sx={{ fontSize: 28 }}>{values.favorite ? '★' : '☆'}</IconButton></FieldTooltip> : null}
                </Stack> : null}
                {compactPrimaryProperties.length > 0 ? <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2.5 }}>{compactPrimaryProperties.map(renderProperty)}</Box> : null}
                {cascadeProperties.length > 0 ? <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: `repeat(${cascadeProperties.length}, minmax(0, 1fr))` }, gap: 2.5 }}>{cascadeProperties.map(renderProperty)}</Box> : null}
                {dateRowFields.length > 0 ? <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: `repeat(${dateRowFields.length}, minmax(0, 1fr))` }, gap: 2.5 }}>
                  {dateRowFields.map((field) => field.kind === 'property' ? renderProperty(field.entry) : <ReadOnlyValue key={field.name} label={field.computed.title ?? field.name} value={getComputedValue(field.computed)} format={field.computed.format ?? 'date'} />)}
                </Box> : null}
                <Box sx={{ minHeight: 320 }}><TabView tabs={tabs} /></Box>
              </Stack>
            </Card>

            {sidebarOpen ? <Stack spacing={1.5} sx={{ minWidth: 0, height: '100%' }}>
              {statusOptions.length > 0 ? <StatusField options={statusOptions} value={values.status} onChange={(next) => updateValue('status', next)} /> : null}
              <Card variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, gap: 2, alignSelf: 'stretch', flex: 1, minHeight: 520, maxHeight: { lg: 'calc(100vh - 64px)' }, overflowY: 'auto' }}>
                <Stack direction="row" alignItems="center" justifyContent="flex-end" sx={{ minHeight: 24 }}>
                  <IconButton type="button" size="sm" variant="plain" aria-label="Hide item sidebar" onClick={onSidebarToggle}>×</IconButton>
                </Stack>
                <Stack direction="row" role="tablist" aria-label="Item sidebar" spacing={0.5} sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', width: '100%' }}>
                  {[
                    ['activity', 'Activity'],
                    ['comments', 'Comments'],
                    ['notes', 'Notes'],
                    ['attachments', 'Attachments'],
                  ].map(([key, label]) => <Button key={key} type="button" size="sm" variant={sidebarTab === key ? 'soft' : 'plain'} color={sidebarTab === key ? 'primary' : 'neutral'} role="tab" aria-selected={sidebarTab === key} onClick={() => setSidebarTab(key)} sx={{ minWidth: 0, width: '100%', px: 0.5, whiteSpace: 'nowrap' }}>{label}</Button>)}
                </Stack>
                {sidebarTab === 'activity' ? <Stack spacing={1} sx={{ overflowY: 'auto' }}>
                  {activity.length > 0 ? [...activity].reverse().map((entry) => <Typography key={entry.id} level="body-sm">{entry.field}: {entry.before} → {entry.after}<Typography component="span" level="body-xs" sx={{ display: 'block', color: 'text.tertiary' }}>{new Date(entry.at).toLocaleString()}</Typography></Typography>) : <Typography level="body-sm" sx={{ color: 'text.tertiary' }}>No activity yet.</Typography>}
                </Stack> : null}
                {sidebarTab === 'comments' ? <Stack spacing={1.5}>
                  {comments.length > 0 ? comments.map((comment, index) => <Card key={comment.id ?? index} variant="soft" sx={{ p: 1.5 }}><Typography level="body-sm">{comment.body}</Typography></Card>) : <Typography level="body-sm" sx={{ color: 'text.tertiary' }}>No comments yet.</Typography>}
                  <TextField label="Comment" hideLabel placeholder="Write a comment..." value={commentDraft} onChange={(event) => setCommentDraft(event.target.value)} />
                  <Button type="button" size="sm" variant="outlined" disabled={!commentDraft.trim()} sx={{ alignSelf: 'flex-end' }} onClick={() => {
                    setComments((current) => [...current, { id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()), body: commentDraft.trim(), created: new Date().toISOString() }])
                    setCommentDraft('')
                  }}>Comment</Button>
                </Stack> : null}
                {sidebarTab === 'notes' || sidebarTab === 'attachments' ? (() => {
                  const name = sidebarTab
                  const schema = getObjectSchema(name === 'attachments' ? 'attachment' : 'note')
                  return schema ? <TableView definition={schema} rows={relations[name] ?? []} /> : null
                })() : null}
              </Card>
            </Stack> : null}
          </Box>
          {relationshipBar}
          <Stack direction="row" justifyContent="flex-end" spacing={1.25}>
            <Button type="button" variant="plain" color="neutral" onClick={handleCancel}>Cancel</Button>
            <Button type="submit" disabled={!isValid} startDecorator={<SaveIcon />}>Save</Button>
          </Stack>
        </Stack>
      </>}

      <Modal open={adding != null} onClose={() => setAdding(null)}>
        <ModalDialog sx={{ width: 'min(1040px, calc(100vw - 32px))', maxHeight: 'calc(100vh - 32px)', overflowY: 'auto' }}>
          {adding ? (
            <FormView
              definition={adding.definition}
              defaults={adding.defaults}
              optionData={optionData}
              optionsFor={optionsFor}
              onRelatedCreate={onRelatedCreate}
              onSave={(record) => {
                const created = { ...record, id: record.id ?? globalThis.crypto?.randomUUID?.() ?? String(Date.now()) }
                onRelatedCreate?.(adding.definition.title.toLowerCase(), created)
                if (adding.fieldName) {
                  const label = created.title ?? created.name ?? adding.defaults?.title ?? 'New Project'
                  setLocalOptions((current) => ({ ...current, [adding.fieldName]: [...(current[adding.fieldName] ?? []), { ...created, value: created.id, label }] }))
                  updateValue(adding.fieldName, created.id)
                } else {
                  setRelations((current) => ({ ...current, [adding.name]: [...(current[adding.name] ?? []), created] }))
                }
                setAdding(null)
              }}
              onCancel={() => setAdding(null)}
            />
          ) : null}
        </ModalDialog>
      </Modal>

      <Modal open={attaching != null} onClose={() => setAttaching(null)}>
        <ModalDialog sx={{ width: 'min(520px, calc(100vw - 32px))' }}>
          {attaching ? (
            <Stack spacing={2}>
              <Typography level="h3">Attach Existing {attaching.relatedSchema?.title ?? 'Item'}</Typography>
              {attaching.attachOptions.length > 0 ? (
                <Select
                  value={attachValue || null}
                  placeholder={`Select ${attaching.relatedSchema?.title.toLowerCase() ?? 'item'}...`}
                  onChange={(_, next) => setAttachValue(next == null ? '' : String(next))}
                >
                  {attaching.attachOptions.map((record) => {
                    const id = record.id ?? record.value
                    const label = record.label ?? record.title ?? record.summary ?? record.name ?? String(id)
                    return <Option key={String(id)} value={String(id)}>{label}</Option>
                  })}
                </Select>
              ) : (
                <Typography level="body-sm" sx={{ color: 'text.tertiary' }}>
                  No existing {attaching.relatedSchema?.title.toLowerCase() ?? 'items'} are available to attach.
                </Typography>
              )}
              <Stack direction="row" justifyContent="flex-end" spacing={1}>
                <Button type="button" variant="plain" color="neutral" onClick={() => setAttaching(null)}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={!attachValue}
                  onClick={() => {
                    const option = attaching.attachOptions.find(
                      (record) => String(record.id ?? record.value) === attachValue,
                    )
                    if (!option) return
                    const id = option.id ?? option.value
                    const displayName = option.label ?? option.title ?? option.summary ?? option.name ?? String(id)
                    const primaryName = ['summary', 'title'].find((name) => attaching.relatedSchema?.properties[name])
                    const record = option.id
                      ? option
                      : { id, ...(primaryName ? { [primaryName]: displayName } : {}) }
                    setRelations((current) => ({
                      ...current,
                      [attaching.name]: [...(current[attaching.name] ?? []), record],
                    }))
                    setAttaching(null)
                  }}
                >
                  Attach
                </Button>
              </Stack>
            </Stack>
          ) : null}
        </ModalDialog>
      </Modal>

    </>
  )
}

export default FormView
