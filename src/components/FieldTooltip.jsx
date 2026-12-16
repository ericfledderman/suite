import { Tooltip } from './atoms/index.jsx'

function FieldTooltip({ description, children }) {
  if (!description) return children
  return <Tooltip title={description} placement="top-start" enterDelay={750} enterNextDelay={750}>{children}</Tooltip>
}

export default FieldTooltip
