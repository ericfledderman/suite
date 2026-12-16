import { created } from '../../properties/created.js'
import { description } from '../../properties/description.js'
import { id } from '../../properties/id.js'
import { title } from '../../properties/title.js'
import { defineObject } from '../../types.js'
import { space } from '../../properties/space.js'

export const team = defineObject({
  title: 'Team',
  description: 'A team that owns projects and organizes work into cycles.',
  storage: { table: 'team', primaryKey: 'id' },
  properties: { id, space, title, description, created },
  relationships: { cycles: { title: 'Cycles', target: 'cycle', cardinality: 'many' } },
})
