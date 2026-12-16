import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import Box from '@mui/joy/Box'
import CssBaseline from '@mui/joy/CssBaseline'
import GlobalStyles from '@mui/joy/GlobalStyles'
import IconButton from '@mui/joy/IconButton'
import Stack from '@mui/joy/Stack'
import Typography from '@mui/joy/Typography'
import { useColorScheme } from '@mui/joy/styles'
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded'
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded'
import SuiteMark from '@mui/icons-material/WidgetsRounded'

function ColorSchemeToggle() {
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

export default function AuthLayout() {
  return <>
    <CssBaseline />
    <GlobalStyles styles={{ ':root': { '--Transition-duration': '0.4s' } }} />
    <Box sx={{ minHeight: '100dvh', display: 'flex', position: 'relative', overflow: 'hidden', bgcolor: 'background.body' }}>
      <Box sx={(theme) => ({
        width: { xs: '100%', md: '50vw' },
        minHeight: '100dvh',
        display: 'flex',
        justifyContent: 'flex-end',
        position: 'relative',
        zIndex: 1,
        backdropFilter: 'blur(12px)',
        backgroundColor: 'rgba(255 255 255 / 0.2)',
        [theme.getColorSchemeSelector('dark')]: { backgroundColor: 'rgba(19 19 24 / 0.55)' },
      })}>
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh', width: '100%', px: { xs: 2, sm: 4 } }}>
          <Box component="header" sx={{ py: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <IconButton variant="soft" color="primary" size="sm" aria-label="Suite"><SuiteMark /></IconButton>
              <Typography level="title-lg" sx={{ fontWeight: 700 }}>Suite</Typography>
            </Stack>
            <ColorSchemeToggle />
          </Box>
          <Box component="main" sx={{ my: 'auto', py: 2, pb: 5, display: 'flex', flexDirection: 'column', gap: 2, width: 400, maxWidth: '100%', mx: 'auto' }}>
            <Outlet />
          </Box>
          <Box component="footer" sx={{ py: 3 }}>
            <Typography level="body-xs" sx={{ textAlign: 'center', color: 'text.tertiary' }}>Suite · Open source productivity</Typography>
          </Box>
        </Box>
      </Box>
      <Box aria-hidden="true" sx={(theme) => ({
        position: { xs: 'absolute', md: 'fixed' },
        inset: 0,
        left: { xs: 0, md: '50vw' },
        bgcolor: 'background.level1',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundImage: 'url(https://images.unsplash.com/photo-1527181152855-fc03fc7949c8?auto=format&w=1400&dpr=2)',
        [theme.getColorSchemeSelector('dark')]: {
          backgroundImage: 'url(https://images.unsplash.com/photo-1572072393749-3ca9c8ea0831?auto=format&w=1400&dpr=2)',
        },
      })} />
    </Box>
  </>
}
