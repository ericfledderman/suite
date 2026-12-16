import { description as details } from '../../properties/description.js'
import { created } from '../../properties/created.js'
import { creator } from '../../properties/creator.js'
import { id } from '../../properties/id.js'
import { initiative as initiativeProperty } from '../../properties/initiative.js'
import { label } from '../../properties/label.js'
import { title } from '../../properties/title.js'
import { team as owningTeam } from '../../properties/team.js'
import { defineObject, defineProperty } from '../../types.js'
import { objectType } from '../../properties/objectType.js'
import { status } from '../../properties/status.js'
import { space } from '../../properties/space.js'

const projectTeam = defineProperty({ ...owningTeam, primary: true, layout: 'cascade' })
const projectInitiative = defineProperty({ ...initiativeProperty, primary: true, layout: 'cascade' })
const projectLabel = defineProperty({ ...label, primary: true, layout: 'cascade' })
const projectType = objectType('project')
const projectStatus = defineProperty({ ...status, default: null, options: [], dependsOn: ['type'], layout: 'toolbar' })

export const project = defineObject({
  title: 'Project',
  description: 'A project that groups related tasks.',
  storage: { table: 'project', primaryKey: 'id' },
  properties: { id, space, title, team: projectTeam, initiative: projectInitiative, label: projectLabel, type: projectType, status: projectStatus, description: details, created, creator },
  relationships: {
    label: { target: 'label', cardinality: 'one' },
    team: { target: 'team', cardinality: 'one' },
    initiative: { target: 'initiative', cardinality: 'one' },
    tasks: { title: 'Tasks', target: 'task', cardinality: 'many' },
    milestones: { title: 'Milestones', target: 'milestone', cardinality: 'many' },
  },
})
