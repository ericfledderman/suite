import { useCallback, useEffect, useMemo, useState } from 'react'
import { getFieldDefinition } from '../schema/types.js'

function readList(key, fallback = []) {
  try {
    if (typeof localStorage === 'undefined') return fallback
    const value = JSON.parse(localStorage.getItem(key) ?? 'null')
    return Array.isArray(value) ? value : fallback
  } catch {
    return fallback
  }
}

const getId = (value) => value?.id ?? value
const getTitle = (value) => value?.label ?? value?.title ?? value?.name ?? value?.summary ?? ''
const asOption = (value) => ({ ...value, value: getId(value), label: getTitle(value) })

function initialStatuses(settings = {}) {
  return (settings.statuses ?? []).map((option) => ({
    ...option,
    id: `builtin-${option.value}`,
    base: settings.workflowObject ?? 'task',
    completed: option.value === 'done',
  }))
}

export default function useSolutionData(solution, definitions) {
  const [records, setRecords] = useState(() => Object.fromEntries(
    Object.keys(definitions).map((name) => [
      name,
      readList(`suite.solution.${solution.slug}.${name}`, solution.initialRecords?.[name] ?? []),
    ]),
  ))
  const [objectTypes, setObjectTypes] = useState(() => readList('suite.object.types'))
  const [statuses, setStatuses] = useState(() => readList('suite.object.statuses', initialStatuses(solution.settings)))
  const [priorities, setPriorities] = useState(() => readList('suite.object.priorities', solution.settings?.priorities ?? []))
  const [users] = useState(() => readList(solution.settings?.currentUserStorageKey ?? 'suite.users'))

  useEffect(() => {
    for (const [name, items] of Object.entries(records)) {
      localStorage.setItem(`suite.solution.${solution.slug}.${name}`, JSON.stringify(items))
    }
  }, [records, solution.slug])
  useEffect(() => { localStorage.setItem('suite.object.types', JSON.stringify(objectTypes)) }, [objectTypes])
  useEffect(() => { localStorage.setItem('suite.object.statuses', JSON.stringify(statuses)) }, [statuses])
  useEffect(() => { localStorage.setItem('suite.object.priorities', JSON.stringify(priorities)) }, [priorities])

  const updateRecords = useCallback((name, update) => {
    setRecords((current) => ({ ...current, [name]: update(current[name] ?? []) }))
  }, [])

  const upsert = useCallback((name, record) => {
    if (!definitions[name]) return
    updateRecords(name, (items) => items.some((item) => String(item.id) === String(record.id))
      ? items.map((item) => String(item.id) === String(record.id) ? record : item)
      : [...items, record])
  }, [definitions, updateRecords])

  const optionsFor = useCallback(({ source, values = {}, name, object }) => {
    if (source?.relation === 'object_type' || name === 'type') {
      const base = source?.base ?? object
      return objectTypes.filter((item) => !base || item.base === base).map((item) => ({ ...item, value: item.id, label: item.name }))
    }
    if (name === 'priority') return priorities
    if (name === 'assignee') return users.map((user) => ({
      ...user,
      value: user.id ?? user.value,
      label: user.label ?? user.name ?? user.displayName ?? user.email ?? 'User',
    }))
    if (name === 'status') {
      const selectedType = objectTypes.find((item) => String(item.id) === String(getId(values.type)))
      const selectedStatuses = selectedType
        ? selectedType.statuses.map((id) => statuses.find((item) => item.id === id)).filter(Boolean)
        : statuses.filter((item) => item.base === (object || solution.settings?.workflowObject) && item.id.startsWith('builtin-'))
      return selectedStatuses.map(({ value, label, color }) => ({ value, label, color }))
    }

    const relation = source?.relation
    if (!relation) return undefined
    let items = records[relation] ?? []
    if (relation === 'milestone') {
      const fromProjects = (records.project ?? []).flatMap((project) => (project.milestones ?? []).map((item) => ({ ...item, project: project.id })))
      items = [...items, ...fromProjects]
      const project = getId(values.project)
      if (project) items = items.filter((item) => String(getId(item.project)) === String(project))
    }
    if (relation === 'cycle') {
      const project = (records.project ?? []).find((item) => String(item.id) === String(getId(values.project)))
      const team = getId(project?.team)
      if (team) items = items.filter((item) => String(getId(item.team)) === String(team))
    }
    if (object === 'project' && relation === 'task') {
      items = items.filter((item) => !getId(item.project) || String(getId(item.project)) === String(values.id ?? ''))
    }
    if (object === 'initiative' && relation === 'project') {
      items = items.filter((item) => !getId(item.initiative) || String(getId(item.initiative)) === String(values.id ?? ''))
    }
    return items.map(asOption)
  }, [objectTypes, priorities, users, statuses, records, solution.settings])

  const related = useCallback((object, record) => Object.fromEntries(
    Object.entries(definitions[object]?.relationships ?? {})
      .filter(([, relationship]) => ['many', 'one-to-many'].includes(relationship.cardinality))
      .map(([name, relationship]) => {
        const target = relationship.target
        const foreignKey = relationship.foreignKey ?? Object.entries(definitions[target]?.properties ?? {})
          .find(([, property]) => getFieldDefinition(property).target === object)?.[0]
        if (!foreignKey) return [name, record?.[name] ?? []]
        const items = (records[target] ?? []).filter((item) => String(getId(item[foreignKey])) === String(record?.id))
        return [name, items]
      }),
  ), [definitions, records])

  const save = useCallback((object, record, wasNew = false) => {
    const saved = { ...record, _new: undefined }
    updateRecords(object, (items) => items.some((item) => String(item.id) === String(saved.id))
      ? items.map((item) => String(item.id) === String(saved.id) ? saved : item)
      : [...items, saved])

    for (const [name, relationship] of Object.entries(definitions[object]?.relationships ?? {})) {
      if (!['many', 'one-to-many'].includes(relationship.cardinality)) continue
      const target = relationship.target
      const foreignKey = relationship.foreignKey ?? Object.entries(definitions[target]?.properties ?? {})
        .find(([, property]) => getFieldDefinition(property).target === object)?.[0]
      if (!foreignKey || !Array.isArray(record[name])) continue
      const selected = new Set(record[name].map((item) => String(item.id)))
      updateRecords(target, (items) => items.map((item) => {
        const linked = String(getId(item[foreignKey])) === String(saved.id)
        if (selected.has(String(item.id))) return { ...item, [foreignKey]: saved.id }
        if (linked) return { ...item, [foreignKey]: null }
        return item
      }))
    }
    return { ...saved, _wasNew: wasNew }
  }, [definitions, updateRecords])

  const rowsFor = useCallback((object) => (records[object] ?? []).map((record) => {
    const row = { ...record }
    for (const [name, property] of Object.entries(definitions[object]?.properties ?? {})) {
      const field = getFieldDefinition(property)
      if (!field.target || !record[name]) continue
      const target = records[field.target] ?? []
      const option = target.find((item) => String(item.id) === String(getId(record[name])))
      if (option) row[name] = asOption(option)
    }
    const status = optionsFor({ name: 'status', values: record, object })?.find((item) => String(item.value) === String(record.status))
    const priority = optionsFor({ name: 'priority', values: record, object })?.find((item) => String(item.value) === String(record.priority))
    if (status) {
      row.statusOption = status
      row.statusComplete = status.value === 'done'
    }
    if (priority) row.priorityOption = priority
    return row
  }), [records, definitions, optionsFor])

  const config = useMemo(() => ({
    records,
    objectTypes,
    statuses,
    priorities,
    users,
    setObjectTypes,
    setStatuses,
    setPriorities,
    upsert,
    related,
    save,
    rowsFor,
    optionsFor,
  }), [records, objectTypes, statuses, priorities, users, upsert, related, save, rowsFor, optionsFor])

  return config
}
