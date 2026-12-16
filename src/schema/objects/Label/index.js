import { created } from '../../properties/created.js'
import { focus as focusProperty } from '../../properties/focus.js'
import { id } from '../../properties/id.js'
import { title } from '../../properties/title.js'
import { defineObject } from '../../types.js'
import { space } from '../../properties/space.js'

export const label = defineObject({
  title: 'Label',
  description: 'A label inherited by a project’s tasks.',
  storage: { table: 'todo_label', primaryKey: 'id' },
  properties: { id, space, title, focus: focusProperty, created },
  relationships: { focus: { target: 'focus', cardinality: 'one' } },
})
