import Table from '@mui/joy/Table'
import Chip from '@mui/joy/Chip'
import Stack from '@mui/joy/Stack'
import Button from './Button.jsx'
import ColorDot from './ColorDot.jsx'
import { getFieldDefinition } from '../schema/types.js'
import { formatDuration } from './formatDuration.js'

function formatCell(property, value, row, name) {
  if (value == null || value === '') return ''
  const field = getFieldDefinition(property)
  if (field.format === 'foreignKey') {
    const label = typeof value === 'object'
      ? value.label ?? value.title ?? value.name ?? ''
      : String(value)
    return label ? <Chip size="sm" variant="soft" color="neutral">{label}</Chip> : ''
  }
  const option = field.options?.find((item) => String(item.value) === String(value)) ?? row?.[`${name}Option`]
  if (option) {
    return option.color ? (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <ColorDot color={option.color} />
        {option.label}
      </span>
    ) : option.label
  }
  if (field.format === 'duration') return formatDuration(value)
  if (field.format === 'date') {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value))
    if (match) return `${match[2]}/${match[3]}/${match[1]}`
  }
  if (typeof value === 'object') return value.label ?? value.title ?? value.name ?? ''
  return String(value)
}

function TableView({ definition, rows = [], onAdd, addLabel = 'Add', onRowClick, visibleColumns }) {
  const allColumns = Object.entries(definition.properties).filter(
    ([name, property]) => name !== 'id' && !['created', 'creator', 'modified', 'modifier'].includes(name) && !property.readOnly && property.table !== false,
  )
  const columns = visibleColumns ? allColumns.filter(([name]) => visibleColumns.includes(name)) : allColumns

  return (
    <Stack spacing={1.5} sx={{ width: '100%', overflowX: 'auto' }}>
      {onAdd ? <Stack direction="row" justifyContent="flex-end">
        <Button type="button" size="sm" onClick={onAdd}>
          <span aria-hidden="true" style={{ fontSize: '1.2em', lineHeight: 0 }}>＋</span>
          {addLabel}
        </Button>
      </Stack> : null}
      <Table
        aria-label={`${definition.title} table`}
        borderAxis="bothBetween"
        hoverRow
        sx={{
          width: '100%',
          minWidth: { xs: 700, lg: '100%' },
          tableLayout: 'auto',
          '& th, & td': { py: 0.75 },
        }}
      >
        <thead>
          <tr>{columns.map(([name, property]) => <th key={name}>{property.title}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={Math.max(columns.length, 1)}>{`No ${definition.title.toLowerCase()} records yet.`}</td></tr>
          ) : rows.map((row, index) => (
            <tr
              key={row.id ?? index}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={onRowClick ? (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onRowClick(row)
                }
              } : undefined}
              aria-label={onRowClick ? `Edit ${row.summary ?? row.title ?? definition.title}` : undefined}
              style={onRowClick ? { cursor: 'pointer' } : undefined}
            >
              {columns.map(([name, property]) => (
                <td key={name} style={['summary', 'title'].includes(name) ? { fontWeight: 700 } : undefined}>
                  {formatCell(property, row[name], row, name)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
    </Stack>
  )
}

export default TableView
