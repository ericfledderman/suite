import { useEffect, useState } from 'react'
import { IconButton } from './atoms/index.jsx'
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded'
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded'
import useColorScheme from '../hooks/useColorScheme.js'

export default function ColorSchemeToggle() {
  const { mode, colorScheme, setMode } = useColorScheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const activeMode = mode === 'system' ? colorScheme : mode

  return <IconButton
    aria-label="Toggle color scheme"
    size="sm"
    variant="outlined"
    disabled={!mounted}
    onClick={() => setMode(activeMode === 'light' ? 'dark' : 'light')}
  >
    {activeMode === 'light' ? <DarkModeRoundedIcon /> : <LightModeRoundedIcon />}
  </IconButton>
}
