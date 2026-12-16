import { todo } from './ToDo/index.js'

export const solutions = Object.freeze({
  [todo.slug]: todo,
})

export const defaultSolution = todo.slug
