import { defineProperty } from '../types.js'

export const project = defineProperty({
  title: 'Project',
  description: 'Project this task belongs to.',
  type: 'object',
  format: 'foreignKey',
  nullable: true,
  primary: true,
  optionSource: { relation: 'project' },
  target: 'project',
  allowCreate: true,
})
