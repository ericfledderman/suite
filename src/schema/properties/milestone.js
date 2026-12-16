import { defineProperty } from '../types.js'

export const milestone = defineProperty({
  title: 'Milestone',
  description: 'Milestone this task contributes to.',
  type: 'object',
  format: 'foreignKey',
  nullable: true,
  tab: 'Planning',
  optionSource: { relation: 'milestone', via: 'project', dependsOn: ['project'] },
  target: 'milestone',
  allowCreate: true,
  dependsOn: ['project'],
})
