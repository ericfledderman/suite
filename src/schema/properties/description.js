import { defineProperty } from '../types.js'

export const description = defineProperty({
  title: 'Description',
  description: 'Additional details about the item.',
  type: 'string',
  format: 'markdown',
  placeholder: 'Write something...',
  nullable: true,
  tab: 'Description',
})
