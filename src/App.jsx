import CssBaseline from '@mui/joy/CssBaseline'
import { CssVarsProvider, StyledEngineProvider } from '@mui/joy/styles'
import Router from './routes/index.jsx'

export default function App() {
  return (
    <StyledEngineProvider injectFirst>
      <CssVarsProvider defaultMode="dark">
        <CssBaseline />
        <Router />
      </CssVarsProvider>
    </StyledEngineProvider>
  )
}
