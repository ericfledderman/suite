import { defineProperty } from '../types.js'

export const modified = defineProperty({
  title: 'Modified',
  description: 'Date and time the item was last updated.',
  type: 'datetime',
  readOnly: true,
})
