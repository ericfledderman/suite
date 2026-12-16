import { description as details } from '../../properties/description.js'
import { created } from '../../properties/created.js'
import { creator } from '../../properties/creator.js'
import { id } from '../../properties/id.js'
import { focus as focusProperty } from '../../properties/focus.js'
import { title } from '../../properties/title.js'
import { defineObject } from '../../types.js'
import { objectType } from '../../properties/objectType.js'
import { status } from '../../properties/status.js'
import { defineProperty } from '../../types.js'
import { space } from '../../properties/space.js'

const initiativeType = objectType('initiative')
const initiativeStatus = defineProperty({ ...status, default: null, options: [], dependsOn: ['type'], layout: 'toolbar' })

export const initiative = defineObject({
  title: 'Initiative',
  description: 'A collection of related projects.',
  storage: { table: 'todo_initiative', primaryKey: 'id' },
  properties: { id, space, title, type: initiativeType, status: initiativeStatus, description: details, focus: focusProperty, created, creator },
  relationships: {
    focus: { target: 'focus', cardinality: 'one' },
    projects: { title: 'Projects', target: 'project', cardinality: 'many' },
  },
})
