import { defineProperty } from '../types.js'

const scopeValues = [1, 2, 3, 5, 8]

export const scope = defineProperty({
  title: 'Scope',
  description: 'Relative scope of the task.',
  type: 'number',
  format: 'options',
  required: true,
  default: 2,
  primary: true,
  options: scopeValues.map((value, index) => ({
    value,
    label: `${value} Points`,
    color: ['green', 'yellow', 'orange', 'orange', 'red'][index],
  })),
})
