import { defineProperty } from '../types.js'

export const status = defineProperty({
  title: 'Status',
  description: 'Current workflow status.',
  type: 'string',
  format: 'options',
  nullable: true,
  default: 'do',
  tab: 'Details',
  options: [
    { value: 'do', label: 'Do', color: 'gray' },
    { value: 'doing', label: 'Doing', color: 'yellow' },
    { value: 'done', label: 'Done', color: 'green' },
  ],
})
