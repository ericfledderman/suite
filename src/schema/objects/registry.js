import { defineObject, defineProperty } from '../types.js'
import { created } from '../properties/created.js'
import { description } from '../properties/description.js'
import { id } from '../properties/id.js'
import { summary } from '../properties/summary.js'
import { title } from '../properties/title.js'
import { task } from './Task/index.js'
import { project } from './Project/index.js'
import { initiative } from './Initiative/index.js'
import { label } from './Label/index.js'
import { tag } from './Tag/index.js'
import { focus } from './Focus/index.js'
import { team } from './Team/index.js'
import { objectType } from './ObjectType/index.js'
import { space as spaceObject } from './Space/index.js'
import { project as projectProperty } from '../properties/project.js'
import { team as teamProperty } from '../properties/team.js'
import { space } from '../properties/space.js'

const date = (title) => defineProperty({ title, type: 'datetime', format: 'timestamp', nullable: true })
const duration = defineProperty({ title: 'Duration', type: 'number', format: 'duration', nullable: true })
const file = defineProperty({ title: 'File', type: 'file', nullable: true })
const body = defineProperty({ title: 'Content', type: 'string', format: 'markup', nullable: true })

const slot = defineObject({ title: 'Slot', properties: { id, space, title, start: date('Start'), end: date('End') } })
const sheet = defineObject({ title: 'Sheet', properties: { id, space, created, duration, description } })
const blocker = defineObject({ title: 'Blocker', properties: { id, space, summary, description } })
const attachment = defineObject({ title: 'Attachment', properties: { id, space, title, file } })
const note = defineObject({ title: 'Note', properties: { id, space, body, created } })
const cycleTeam = defineProperty({ ...teamProperty, nullable: false, required: true, primary: true })
const milestoneProject = defineProperty({ ...projectProperty, nullable: false, required: true })
const cycle = defineObject({
  title: 'Cycle',
  properties: { id, space, title, team: cycleTeam, start: date('Start'), end: date('End') },
  relationships: { team: { target: 'team', cardinality: 'one' } },
})
const milestone = defineObject({
  title: 'Milestone',
  properties: { id, space, title, project: milestoneProject, description },
  relationships: { project: { target: 'project', cardinality: 'one' } },
})

export const objectSchemas = Object.freeze({
  attachment,
  blocker,
  cycle,
  focus,
  initiative,
  object_type: objectType,
  space: spaceObject,
  label,
  milestone,
  note,
  project,
  sheet,
  slot,
  tag,
  team,
  task,
})

export function getObjectSchema(name) {
  return objectSchemas[name] ?? null
}
