import { defineProperty } from '../types.js'

export const defer = defineProperty({
  title: 'Defer',
  description: 'Keep this reviewed task out of view until this date.',
  type: 'datetime',
  format: 'date',
  nullable: true,
  tab: 'Planning',
  default: () => {
    const today = new Date()
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  },
})
