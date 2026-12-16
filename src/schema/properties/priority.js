import { defineProperty } from '../types.js'

export const priority = defineProperty({
  title: 'Priority',
  description: 'Relative importance of the task.',
  type: 'number',
  format: 'options',
  default: 2,
  min: 0,
  primary: true,
  options: [
    { value: 0, label: 'None', color: 'gray' },
    { value: 1, label: 'Low', color: 'green' },
    { value: 2, label: 'Medium', color: 'yellow' },
    { value: 3, label: 'High', color: 'orange' },
    { value: 4, label: 'Urgent', color: 'red' },
    { value: 5, label: 'Critical', color: 'red' },
  ],
})
