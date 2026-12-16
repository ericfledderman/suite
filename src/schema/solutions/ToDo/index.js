import { initiative } from '../../objects/Initiative/index.js'
import { label } from '../../objects/Label/index.js'
import { project } from '../../objects/Project/index.js'
import { tag } from '../../objects/Tag/index.js'
import { task } from '../../objects/Task/index.js'
import { status } from '../../properties/status.js'
import { priority } from '../../properties/priority.js'

export const todo = Object.freeze({
  slug: 'todo',
  title: 'To Do',
  defaultObject: 'task',
  initialRecords: Object.freeze({
    task: Object.freeze([Object.freeze({
      id: '4ad0061e-995f-4db6-bec9-fcad2b11d782',
      summary: 'Task 1',
      defer: '2026-12-13',
      estimate: 0,
      priority: 2,
      status: 'do',
      scope: 2,
    })]),
  }),
  settings: Object.freeze({
    objectTypes: true,
    statuses: status.options,
    priorities: priority.options,
    currentUserStorageKey: 'suite.users',
  }),
  contentAreas: Object.freeze([
    Object.freeze({ object: 'initiative' }),
    Object.freeze({ object: 'project' }),
    Object.freeze({ object: 'task' }),
  ]),
  overflow: Object.freeze({
    objects: Object.freeze(['label', 'tag']),
    actions: Object.freeze([Object.freeze({ id: 'types', title: 'Types & Workflows' })]),
  }),
  objects: Object.freeze({ initiative, label, project, tag, task }),
})
