import { defineProperty } from '../types.js'

export const creator = defineProperty({
  title: 'Creator',
  description: 'User who created the item.',
  type: 'user',
  readOnly: true,
})
