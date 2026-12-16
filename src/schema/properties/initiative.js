import { defineProperty } from '../types.js'

export const initiative = defineProperty({
  title: 'Initiative',
  description: 'Initiative this project contributes to.',
  type: 'object',
  format: 'foreignKey',
  nullable: true,
  optionSource: { relation: 'initiative' },
  target: 'initiative',
  allowCreate: true,
})
