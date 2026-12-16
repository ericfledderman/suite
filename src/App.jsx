import CssBaseline from '@mui/joy/CssBaseline'
import { CssVarsProvider, StyledEngineProvider } from '@mui/joy/styles'
import Router from './routes/index.jsx'
import { AuthProvider } from './providers/AuthProvider.jsx'

export default function App() {
  return (
    <StyledEngineProvider injectFirst>
      <CssVarsProvider defaultMode="system" modeStorageKey="suite-color-scheme">
        <CssBaseline />
        <AuthProvider>
          <Router />
        </AuthProvider>
      </CssVarsProvider>
    </StyledEngineProvider>
  )
}
