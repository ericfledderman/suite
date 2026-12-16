import { Stack } from './atoms/index.jsx'
import ReadOnlyValue from './ReadOnlyValue.jsx'

function ReadOnlyFields({ properties, value }) {
  const rows = [
    ['modified', 'modifier'],
    ['created', 'creator'],
    ['id'],
  ].map((names) => names.map((name) => properties.find(([propertyName]) => propertyName === name)).filter(Boolean)).filter((row) => row.length)

  return (
    <Stack spacing={2}>
      {rows.map((row, index) => (
        <Stack key={index} direction="row" spacing={4}>
          {row.map(([name, property]) => {
            return (
              <Stack key={name} sx={{ flex: 1, minWidth: 0 }}>
                <ReadOnlyValue label={property.title} value={value?.[name]} />
              </Stack>
            )
          })}
        </Stack>
      ))}
    </Stack>
  )
}

export default ReadOnlyFields
