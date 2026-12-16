import { description } from '../../properties/description.js'
import { title } from '../../properties/title.js'
import { defineObject } from '../../types.js'
import { space } from '../../properties/space.js'

export const tag = defineObject({
  title: 'Tag',
  properties: { space, title, description },
})
