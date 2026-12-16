import { getFieldDefinition } from '../schema/types.js'

export const taskViewStorageKey = 'suite.task.views'
export const defaultTaskSearchPrefs = Object.freeze({
  includeCompleted: false,
  includeDeferred: false,
  groupBy: '',
  sortField: '',
  sortDirection: 'asc',
  statuses: [],
  priorities: [],
})

export function normalizeTaskSearchPrefs(prefs = {}) {
  return { ...defaultTaskSearchPrefs, ...prefs, statuses: prefs.statuses ?? [], priorities: prefs.priorities ?? [] }
}

export const builtInTaskViews = [
  { id: 'inbox', title: 'Inbox' },
  { id: 'today', title: 'Today' },
  { id: 'upcoming', title: 'Upcoming' },
  { id: 'anytime', title: 'Anytime' },
  { id: 'someday', title: 'Someday' },
]

export const taskSortFields = [
  { name: 'deadline', title: 'Deadline' },
  { name: 'priority', title: 'Priority' },
  { name: 'focusWeight', title: 'Focus Weight' },
  { name: 'remainingEstimate', title: 'Estimate Remaining' },
  { name: 'scope', title: 'Scope' },
  { name: 'status', title: 'Status' },
  { name: 'summary', title: 'Summary' },
]

export const virtualFilterFields = [
  { name: 'start', title: 'Start', type: 'datetime', format: 'date' },
  { name: 'focusWeight', title: 'Focus Weight', type: 'number' },
  { name: 'remainingEstimate', title: 'Estimate Remaining', type: 'number', format: 'duration' },
]

export function getTableColumns(definition) {
  return Object.entries(definition.properties).filter(
    ([name, property]) => name !== 'id' &&
      !['created', 'creator', 'modified', 'modifier'].includes(name) &&
      !property.readOnly && property.table !== false,
  )
}

export function getFilterFields(definition) {
  const properties = Object.entries(definition.properties)
    .filter(([name]) => name !== 'id' && !['created', 'creator', 'modified', 'modifier'].includes(name))
    .map(([name, property]) => ({ name, title: property.title, ...getFieldDefinition(property) }))
  return [...properties, ...virtualFilterFields]
}

const defaultSort = [
  { field: 'deadline', direction: 'asc' },
  { field: 'priority', direction: 'desc' },
  { field: 'focusWeight', direction: 'desc' },
  { field: 'remainingEstimate', direction: 'asc' },
  { field: 'scope', direction: 'asc' },
  { field: 'status', direction: 'desc' },
  { field: 'summary', direction: 'asc' },
]

export function createDefaultTaskView(definition) {
  return {
    columns: getTableColumns(definition).map(([name]) => name),
    sorts: defaultSort.map((rule) => ({ ...rule })),
    hideCompleted: true,
    hideDeferred: true,
    filterLogic: 'all',
    filters: [],
    groupBy: null,
  }
}

export function localToday() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function dateOnly(value) {
  if (value == null || value === '') return ''
  return String(value).slice(0, 10)
}

function labelOf(value) {
  if (value == null) return ''
  if (typeof value !== 'object') return String(value)
  return String(value.label ?? value.title ?? value.summary ?? value.name ?? value.id ?? '')
}

export function getTaskStart(task) {
  const starts = (task.slots ?? []).map((slot) => dateOnly(slot.start)).filter(Boolean).sort()
  return starts[0] ?? dateOnly(task.start)
}

export function getRemainingEstimate(task) {
  const estimate = Number(task.estimate) || 0
  const spent = (task.sheets ?? []).reduce((total, sheet) => total + (Number(sheet.duration) || 0), 0)
  return estimate - spent
}

export function getTaskValue(task, field) {
  switch (field) {
    case 'start': return getTaskStart(task)
    case 'focusWeight': return Number(task.focusWeight ?? task.focus_weight ?? task.focus?.weight ?? 0)
    case 'remainingEstimate': return getRemainingEstimate(task)
    case 'deadline':
    case 'defer': return dateOnly(task[field])
    default: return task[field]
  }
}

function normalized(value) {
  return labelOf(value).trim().toLocaleLowerCase()
}

function matchesRule(task, rule) {
  const value = getTaskValue(task, rule.field)
  const empty = value == null || value === ''
  const target = rule.value
  switch (rule.operator) {
    case 'isEmpty': return empty
    case 'isNotEmpty': return !empty
    case 'is': return normalized(value) === normalized(target)
    case 'isNot': return normalized(value) !== normalized(target)
    case 'contains': return normalized(value).includes(normalized(target))
    case 'doesNotContain': return !normalized(value).includes(normalized(target))
    case 'isGreater': return Number(value) > Number(target)
    case 'isAtLeast': return Number(value) >= Number(target)
    case 'isLess': return Number(value) < Number(target)
    case 'isAtMost': return Number(value) <= Number(target)
    case 'before': return String(value) < String(target)
    case 'after': return String(value) > String(target)
    case 'onOrBefore': return String(value) <= String(target)
    case 'onOrAfter': return String(value) >= String(target)
    default: return true
  }
}

export function taskPassesView(task, viewId, config, today = localToday()) {
  if (config.hideCompleted && (task.status === 'done' || task.statusComplete)) return false
  if (config.hideDeferred && task.defer && dateOnly(task.defer) > today) return false

  const activeRules = (config.filters ?? []).filter((rule) => rule.field && rule.operator && rule.value !== '')
  if (activeRules.length > 0) {
    const matches = activeRules.map((rule) => matchesRule(task, rule))
    if (config.filterLogic === 'any' ? !matches.some(Boolean) : !matches.every(Boolean)) return false
  }

  const start = getTaskStart(task)
  const deadline = dateOnly(task.deadline)
  const project = task.project
  const hasProject = project != null && project !== ''
  switch (viewId) {
    case 'inbox': return !hasProject
    case 'today':
      return hasProject && Boolean(
        (start && start <= today) ||
        (deadline && deadline <= today) ||
        (task.defer && dateOnly(task.defer) <= today),
      )
    case 'upcoming': return Boolean((start && start > today) || (deadline && deadline > today))
    case 'anytime': return hasProject && Boolean(start && start <= today)
    case 'someday': return hasProject && !start
    default: return true
  }
}

function statusRank(value) {
  return ({ do: 0, doing: 1, done: 2 })[value] ?? -1
}

function sortValue(task, field) {
  if (field === 'summary') return normalized(task.summary ?? task.title)
  if (field === 'status') return statusRank(task.status)
  return getTaskValue(task, field)
}

function compareValues(left, right, direction) {
  if (left == null || left === '') return right == null || right === '' ? 0 : 1
  if (right == null || right === '') return -1
  const comparison = typeof left === 'number' && typeof right === 'number'
    ? left - right
    : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' })
  return direction === 'desc' ? -comparison : comparison
}

export function sortTasks(rows, sorts) {
  return rows.map((row, index) => ({ row, index })).sort((first, second) => {
    for (const rule of sorts ?? []) {
      const result = compareValues(sortValue(first.row, rule.field), sortValue(second.row, rule.field), rule.direction)
      if (result !== 0) return result
    }
    return first.index - second.index
  }).map(({ row }) => row)
}

export function readSavedTaskViews() {
  try {
    const value = JSON.parse(localStorage.getItem(taskViewStorageKey) ?? '[]')
    return Array.isArray(value) ? value.filter((view) => view && view.id && view.name && view.config) : []
  } catch {
    return []
  }
}
