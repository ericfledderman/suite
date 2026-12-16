import { defineProperty } from '../types.js'

export const focus = defineProperty({
  title: 'Focus',
  description: 'Focus area this item belongs to.',
  type: 'object',
  format: 'foreignKey',
  nullable: true,
  optionSource: { relation: 'focus' },
  target: 'focus',
  allowCreate: true,
})
