import { created } from '../../properties/created.js'
import { creator } from '../../properties/creator.js'
import { deadline } from '../../properties/deadline.js'
import { defer } from '../../properties/defer.js'
import { cycle } from '../../properties/cycle.js'
import { milestone } from '../../properties/milestone.js'
import { defineObject, defineProperty } from '../../types.js'
import { description as details } from '../../properties/description.js'
import { id } from '../../properties/id.js'
import { modified } from '../../properties/modified.js'
import { modifier } from '../../properties/modifier.js'
import { scope } from '../../properties/scope.js'
import { priority } from '../../properties/priority.js'
import { project } from '../../properties/project.js'
import { summary } from '../../properties/summary.js'
import { status } from '../../properties/status.js'
import { objectType } from '../../properties/objectType.js'
import { favorite } from '../../properties/favorite.js'
import { assignee } from '../../properties/assignee.js'
import { space } from '../../properties/space.js'

const estimate = defineProperty({
  title: 'Estimate',
  description: 'Estimated total time to complete this task, in hours and minutes.',
  type: 'number',
  format: 'duration',
  default: 0,
  min: 0,
  tab: 'Effort',
})

const taskProject = defineProperty({ ...project, layout: 'cascade' })
const taskType = objectType('task')
const taskStatus = defineProperty({ ...status, dependsOn: ['type'], layout: 'toolbar' })
const taskDescription = defineProperty({ ...details, table: false })

const sumSheetTime = ({ value }) =>
  (value.sheets ?? []).reduce((total, sheet) => total + (Number(sheet.duration) || 0), 0)

const sumSlotTime = ({ value }) =>
  (value.slots ?? []).reduce((total, slot) => {
    const duration = Number(slot.duration)
    if (Number.isFinite(duration)) return total + duration
    const start = Date.parse(slot.start)
    const end = Date.parse(slot.end)
    return Number.isFinite(start) && Number.isFinite(end) && end > start
      ? total + (end - start) / 60000
      : total
  }, 0)

const subtaskProgress = ({ value }) => {
  const subtasks = value.subtasks ?? []
  const completed = subtasks.filter((task) => task.status === 'done' || task.statusComplete).length
  return `${completed}/${subtasks.length}`
}

export const task = defineObject({
  title: 'Task',
  description: 'A task to complete.',
  storage: { table: 'task', primaryKey: 'id' },
  properties: {
    id,
    space,
    summary,
    deadline,
    defer,
    estimate,
    status: taskStatus,
    type: taskType,
    favorite,
    assignee,
    priority,
    scope,
    project: taskProject,
    milestone,
    cycle,
    description: taskDescription,
    modified,
    modifier,
    created,
    creator,
  },
  relationships: {
    project: { target: 'project', cardinality: 'one' },
    cycle: { target: 'cycle', cardinality: 'one' },
    milestone: { target: 'milestone', cardinality: 'one' },
    slots: {
      title: 'Slots',
      target: 'slot',
      cardinality: 'many',
      description: 'Task start is derived from its earliest slot.',
    },
    notes: {
      title: 'Notes',
      target: 'note',
      cardinality: 'many',
      through: 'note_object',
      scope: 'space',
      visibility: 'creator',
      description: 'Private notes linked to this task and other objects in the same Space.',
    },
    sheets: { title: 'Sheets', target: 'sheet', cardinality: 'many' },
    blockers: { title: 'Blockers', target: 'blocker', cardinality: 'many' },
    subtasks: { title: 'Subtasks', target: 'task', cardinality: 'many' },
    attachments: { title: 'Attachments', target: 'attachment', cardinality: 'many' },
    tags: { title: 'Tags', target: 'tag', cardinality: 'many' },
  },
  views: {
    default: {
      mode: 'list',
      hideCompleted: true,
      hideDeferred: true,
      filters: [],
      sorts: [
        { field: 'deadline', direction: 'asc' },
        { field: 'priority', direction: 'desc' },
        { field: 'focusWeight', direction: 'desc' },
        { field: 'remainingEstimate', direction: 'asc' },
        { field: 'scope', direction: 'asc' },
        { field: 'status', direction: 'desc' },
        { field: 'summary', direction: 'asc' },
      ],
    },
    collections: [
      { id: 'inbox', title: 'Inbox' },
      { id: 'today', title: 'Today' },
      { id: 'upcoming', title: 'Upcoming' },
      { id: 'anytime', title: 'Anytime' },
      { id: 'someday', title: 'Someday' },
    ],
    modes: [
      { id: 'list', label: 'List (Table)', icon: 'list' },
      { id: 'board', label: 'Board (Kanban)', icon: 'board' },
      { id: 'timeline', label: 'Timeline (Gantt)', icon: 'timeline' },
      { id: 'calendar', label: 'Calendar', icon: 'calendar' },
      { id: 'map', label: 'Map (Geographical)', icon: 'map' },
      { id: 'charts', label: 'Charts', icon: 'charts' },
      { id: 'pivot', label: 'Pivot Table', icon: 'pivot' },
      { id: 'cohort', label: 'Cohort', icon: 'cohort' },
    ],
    sortFields: [
      { name: 'deadline', title: 'Deadline' },
      { name: 'priority', title: 'Priority' },
      { name: 'focusWeight', title: 'Focus Weight' },
      { name: 'remainingEstimate', title: 'Estimate Remaining' },
      { name: 'scope', title: 'Scope' },
      { name: 'status', title: 'Status' },
      { name: 'summary', title: 'Summary' },
    ],
    virtualFields: [
      { name: 'start', title: 'Start', type: 'datetime', format: 'date' },
      { name: 'focusWeight', title: 'Focus Weight', type: 'number' },
      { name: 'remainingEstimate', title: 'Estimate Remaining', type: 'number', format: 'duration' },
    ],
    form: {
      overview: [
        { id: 'planned', title: 'Planned', icon: 'planned', source: { computed: 'scheduled' }, format: 'duration', suffix: 'Hours', color: 'primary.400' },
        { id: 'subtasks', title: 'Tasks', icon: 'tasks', source: { computed: 'subtaskProgress' }, color: 'secondary.400' },
        { id: 'status', title: 'Status', icon: 'status', kind: 'workflow', property: 'status', flex: 1.8 },
        { id: 'sheets', title: 'Timesheets', icon: 'sheets', source: { computed: 'timeSpent' }, compare: { property: 'estimate' }, format: 'duration', suffix: 'Hours', color: 'success.400' },
        { id: 'burndown', title: 'Burndown Chart', icon: 'chart', kind: 'action' },
      ],
    },
  },
  computed: {
    start: {
      title: 'Start',
      type: 'datetime',
      format: 'date',
      from: 'slots.start',
      aggregation: 'earliest',
      readOnly: true,
      tab: 'Details',
    },
    timeSpent: { title: 'Time Spent', tab: 'Effort', calculate: sumSheetTime },
    scheduled: { title: 'Scheduled', tab: 'Effort', calculate: sumSlotTime },
    stillToPlan: {
      title: 'Still to Plan',
      tab: 'Effort',
      calculate: ({ value, values }) => Math.max(0, (Number(values.estimate) || 0) - sumSheetTime({ value }) - sumSlotTime({ value })),
    },
    subtaskProgress: { title: 'Tasks', calculate: subtaskProgress },
  },
})
