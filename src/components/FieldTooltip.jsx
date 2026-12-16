import Tooltip from '@mui/joy/Tooltip'

function FieldTooltip({ description, children }) {
  if (!description) return children
  return <Tooltip title={description} placement="top-start" enterDelay={750} enterNextDelay={750}>{children}</Tooltip>
}

export default FieldTooltip
