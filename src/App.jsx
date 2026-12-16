import Router from './routes/index.jsx'
import { AuthProvider } from './providers/AuthProvider.jsx'
import DesignSystemProvider from './providers/DesignSystemProvider.jsx'

export default function App() {
  return (
    <DesignSystemProvider defaultMode="system">
      <AuthProvider>
        <Router />
      </AuthProvider>
    </DesignSystemProvider>
  )
}
