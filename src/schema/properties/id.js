import { defineProperty } from '../types.js'

export const id = defineProperty({
  title: 'ID',
  description: 'Unique identifier for the item.',
  type: 'string',
  format: 'uuid',
  readOnly: true,
})
