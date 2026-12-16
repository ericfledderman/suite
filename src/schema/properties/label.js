import { defineProperty } from '../types.js'

export const label = defineProperty({
  title: 'Label',
  description: 'Label assigned to the project.',
  type: 'object',
  format: 'foreignKey',
  nullable: true,
  optionSource: { relation: 'label' },
  target: 'label',
  allowCreate: true,
})
