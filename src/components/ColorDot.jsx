const colors = Object.freeze({
  gray: '#8c959f',
  green: '#3fb950',
  yellow: '#d29922',
  orange: '#f0883e',
  red: '#f85149',
})

function ColorDot({ color }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        width: 9,
        height: 9,
        borderRadius: '50%',
        backgroundColor: colors[color] ?? colors.gray,
      }}
    />
  )
}

export default ColorDot
