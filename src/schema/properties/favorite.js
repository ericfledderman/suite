import { defineProperty } from '../types.js'

export const favorite = defineProperty({
  title: 'Favorite',
  description: 'Keep this item easy to find.',
  type: 'boolean',
  default: false,
  layout: 'toolbar',
  table: false,
})
