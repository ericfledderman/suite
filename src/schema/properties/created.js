import { defineProperty } from '../types.js'

export const created = defineProperty({
  title: 'Created',
  description: 'Date and time the item was created.',
  type: 'datetime',
  readOnly: true,
})
