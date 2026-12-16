import { defineProperty } from '../types.js'

export const modifier = defineProperty({
  title: 'Modifier',
  description: 'User who last updated the item.',
  type: 'user',
  readOnly: true,
})
