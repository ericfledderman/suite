import { defineProperty } from '../types.js'

export const assignee = defineProperty({
  title: 'Assignee',
  description: 'Person responsible for this task.',
  type: 'user',
  nullable: true,
  default: null,
  tab: 'Details',
})
