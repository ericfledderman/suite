import { defineProperty } from '../types.js'

export const summary = defineProperty({
  title: 'Summary',
  description: 'Short description of the task.',
  type: 'string',
  required: true,
  minLength: 3,
  maxLength: 128,
  primary: true,
  layout: 'full',
  name: true,
  variant: 'plain',
})
