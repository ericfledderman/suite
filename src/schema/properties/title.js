import { defineProperty } from '../types.js'

export const title = defineProperty({
  title: 'Title',
  description: 'Display name of the item.',
  type: 'string',
  required: true,
  minLength: 3,
  maxLength: 32,
  name: true,
})
