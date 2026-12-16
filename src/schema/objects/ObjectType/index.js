import { id } from '../../properties/id.js'
import { title } from '../../properties/title.js'
import { defineObject, defineProperty } from '../../types.js'
import { space } from '../../properties/space.js'

const base = defineProperty({
  title: 'Object',
  type: 'string',
  format: 'options',
  options: [
    { value: 'task', label: 'Task' },
    { value: 'project', label: 'Project' },
    { value: 'initiative', label: 'Initiative' },
  ],
})

export const objectType = defineObject({
  title: 'Object Type',
  properties: { id, space, title, object: base },
})
