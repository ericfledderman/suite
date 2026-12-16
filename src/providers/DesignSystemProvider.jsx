import { CssVarsProvider as JoyCssVarsProvider, StyledEngineProvider } from '@mui/joy/styles'
import { CssBaseline } from '../components/atoms/index.jsx'

export default function DesignSystemProvider({ children, defaultMode = 'system' }) {
  return <StyledEngineProvider injectFirst>
    <JoyCssVarsProvider defaultMode={defaultMode} modeStorageKey="suite-color-scheme">
      <CssBaseline />
      {children}
    </JoyCssVarsProvider>
  </StyledEngineProvider>
}
