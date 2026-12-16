import { defineProperty } from '../types.js'

export const deadline = defineProperty({
  title: 'Deadline',
  description: 'Date the item is due.',
  type: 'datetime',
  format: 'date',
  nullable: true,
  primary: true,
  layout: 'date-row',
  layoutOrder: 3,
})
