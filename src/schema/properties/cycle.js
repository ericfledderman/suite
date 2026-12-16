import { defineProperty } from '../types.js'

export const cycle = defineProperty({
  title: 'Cycle',
  description: 'Cycle this task is planned for.',
  type: 'object',
  format: 'foreignKey',
  nullable: true,
  tab: 'Planning',
  optionSource: { relation: 'cycle', via: 'project.team', dependsOn: ['project'] },
  target: 'cycle',
  allowCreate: true,
  dependsOn: ['project'],
})
