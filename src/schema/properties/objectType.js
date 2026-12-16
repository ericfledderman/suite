import { defineProperty } from '../types.js'

export function objectType(base) {
  return defineProperty({
    title: 'Type',
    description: 'Type of this item.',
    type: 'object',
    format: 'foreignKey',
    nullable: true,
    tab: 'Details',
    optionSource: { relation: 'object_type', base },
    target: 'object_type',
  })
}
