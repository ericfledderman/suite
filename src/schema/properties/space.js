import { defineProperty } from '../types.js'

export const space = defineProperty({
  title: 'Space',
  description: 'Space this object belongs to. Empty represents the user’s private default Space.',
  type: 'object',
  format: 'foreignKey',
  target: 'space',
  nullable: true,
  readOnly: true,
  table: false,
})
