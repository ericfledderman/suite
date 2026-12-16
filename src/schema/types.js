import Checkbox from '@mui/joy/Checkbox'
import Input from '@mui/joy/Input'
import Select from '@mui/joy/Select'
import Switch from '@mui/joy/Switch'
import Textarea from '@mui/joy/Textarea'
import DateField from '../components/DateField.jsx'
import DurationField from '../components/DurationField.jsx'
import MarkdownField from '../components/MarkdownField.jsx'
import SelectField from '../components/SelectField.jsx'
import TextField from '../components/TextField.jsx'
import RelationField from '../components/RelationField.jsx'

const stringFormats = Object.freeze({
  email: Object.freeze({ props: Object.freeze({ type: 'email' }) }),
  phone: Object.freeze({ props: Object.freeze({ type: 'tel' }) }),
  markdown: Object.freeze({ component: MarkdownField }),
  markup: Object.freeze({ component: Textarea }),
  url: Object.freeze({ props: Object.freeze({ type: 'url' }) }),
  uuid: Object.freeze({ props: Object.freeze({ type: 'text' }) }),
  options: Object.freeze({ component: SelectField }),
})

const datetimeFormats = Object.freeze({
  date: Object.freeze({ format: 'date' }),
  time: Object.freeze({ format: 'time' }),
  timestamp: Object.freeze({ format: 'timestamp' }),
})

const numberFormats = Object.freeze({
  currency: Object.freeze({ format: 'currency' }),
  percent: Object.freeze({ format: 'percent' }),
  duration: Object.freeze({ format: 'duration', component: DurationField }),
  options: Object.freeze({ component: SelectField }),
})

const booleanFormats = Object.freeze({
  active: Object.freeze({ labels: Object.freeze({ true: 'Active', false: 'Inactive' }) }),
})

const arrayFormats = Object.freeze({
  options: Object.freeze({ component: SelectField, multiple: true }),
})

const objectFormats = Object.freeze({
  options: Object.freeze({ component: SelectField }),
  foreignKey: Object.freeze({ component: RelationField }),
})

export const dataTypeDefinitions = Object.freeze({
  array: Object.freeze({ component: Select, formats: arrayFormats }),
  boolean: Object.freeze({
    component: Checkbox,
    labels: Object.freeze({ true: 'True', false: 'False' }),
    formats: booleanFormats,
  }),
  datetime: Object.freeze({
    component: DateField,
    formats: datetimeFormats,
  }),
  number: Object.freeze({
    component: Input,
    props: Object.freeze({ type: 'number' }),
    formats: numberFormats,
  }),
  object: Object.freeze({ component: Textarea, formats: objectFormats }),
  string: Object.freeze({ component: TextField, formats: stringFormats }),
  file: Object.freeze({ component: Input, props: Object.freeze({ type: 'file' }) }),
  sync: Object.freeze({ component: Switch }),
  user: Object.freeze({ component: RelationField }),
})

export const dataTypes = Object.freeze([
  ...Object.keys(dataTypeDefinitions),
])

export function getFieldDefinition(property) {
  const definition = dataTypeDefinitions[property.type]

  if (!definition) {
    throw new TypeError(`Unsupported data type: ${property.type}`)
  }

  const format = property.format
  const formatted = format ? definition.formats?.[format] : undefined

  if (format && !formatted) {
    throw new TypeError(`Unsupported ${property.type} format: ${format}`)
  }

  return Object.freeze({
    component: formatted?.component ?? definition.component,
    props: Object.freeze({
      ...definition.props,
      ...formatted?.props,
      ...(property.variant ? { variant: property.variant } : {}),
    }),
    format: formatted?.format ?? format ?? null,
    formatOptions: property.formatOptions ?? null,
    options: property.options ?? null,
    optionSource: property.optionSource ?? null,
    target: property.target ?? null,
    allowCreate: property.allowCreate ?? false,
    dependsOn: property.dependsOn ?? Object.freeze([]),
    multiple: formatted?.multiple ?? false,
    labels: formatted?.labels ?? definition.labels ?? null,
  })
}

export function defineProperty(definition) {
  if (!definition.title || !dataTypes.includes(definition.type)) {
    throw new TypeError('A property requires a title and a supported data type.')
  }

  getFieldDefinition(definition)

  const normalized = { ...definition }
  if (normalized.required && normalized.default !== undefined && normalized.default !== null && normalized.default !== '') {
    normalized.required = false
  }

  return Object.freeze(normalized)
}

export function defineObject(definition) {
  if (!definition.title || !definition.properties) {
    throw new TypeError('An object requires a title and properties.')
  }

  return Object.freeze({
    ...definition,
    properties: Object.freeze({ ...definition.properties }),
  })
}
