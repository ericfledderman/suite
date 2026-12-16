import { defineProperty } from '../types.js'

export const team = defineProperty({
  title: 'Team',
  description: 'Team responsible for the project.',
  type: 'object',
  format: 'foreignKey',
  nullable: true,
  optionSource: { relation: 'team' },
  target: 'team',
  allowCreate: true,
})
