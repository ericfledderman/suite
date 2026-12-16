import { created } from '../../properties/created.js'
import { id } from '../../properties/id.js'
import { title } from '../../properties/title.js'
import { defineObject } from '../../types.js'
import { space } from '../../properties/space.js'

export const focus = defineObject({
  title: 'Focus',
  description: 'A focus area that groups initiatives and labels.',
  storage: { table: 'todo_focus', primaryKey: 'id' },
  properties: { id, space, title, created },
  relationships: {
    initiatives: { title: 'Initiatives', target: 'initiative', cardinality: 'many' },
    labels: { title: 'Labels', target: 'label', cardinality: 'many' },
  },
})
