import { useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router'
import Alert from '@mui/joy/Alert'
import Button from '@mui/joy/Button'
import Divider from '@mui/joy/Divider'
import FormControl from '@mui/joy/FormControl'
import FormLabel from '@mui/joy/FormLabel'
import Input from '@mui/joy/Input'
import Link from '@mui/joy/Link'
import Stack from '@mui/joy/Stack'
import Typography from '@mui/joy/Typography'
import GoogleIcon from '@mui/icons-material/Google'
import AppleIcon from '@mui/icons-material/Apple'
import GitHubIcon from '@mui/icons-material/GitHub'
import { useAuth } from '../../providers/AuthProvider.jsx'
import { defaultSolution } from '../../schema/solutions/index.js'

const routes = {
  login: { title: 'Login', submit: 'Login' },
  signUp: { title: 'Sign Up', submit: 'Sign Up' },
  forgotPassword: { title: 'Reset Your Password', submit: 'Send Reset Link' },
  updatePassword: { title: 'Choose a New Password', submit: 'Update Password' },
}

export default function AuthScreen({ mode }) {
  const { client, configError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState(configError?.message ?? '')
  const [busy, setBusy] = useState(false)
  const config = routes[mode]

  async function submit(event) {
    event.preventDefault()
    if (!client) return
    setBusy(true)
    setError('')
    setMessage('')
    const redirectTo = `${window.location.origin}/auth/update-password`

    try {
      if (mode === 'login') {
        const { error: authError } = await client.auth.signInWithPassword({ email, password })
        if (authError) throw authError
        navigate(location.state?.from?.pathname ?? `/${defaultSolution}`, { replace: true })
      } else if (mode === 'signUp') {
        const { data, error: authError } = await client.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/login` },
        })
        if (authError) throw authError
        if (data.session) navigate(`/${defaultSolution}`, { replace: true })
        else setMessage('Check your email to confirm your account.')
      } else if (mode === 'forgotPassword') {
        const { error: authError } = await client.auth.resetPasswordForEmail(email, { redirectTo })
        if (authError) throw authError
        setMessage('If an account exists for that email, a password reset link is on its way.')
      } else {
        const { error: authError } = await client.auth.updateUser({ password })
        if (authError) throw authError
        setMessage('Your password has been updated.')
        setPassword('')
      }
    } catch (authError) {
      setError(authError.message ?? 'Authentication failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function loginWithProvider(provider) {
    if (!client) return
    setBusy(true)
    setError('')
    try {
      const { error: authError } = await client.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/` },
      })
      if (authError) throw authError
    } catch (authError) {
      setError(authError.message ?? `Could not continue with ${provider}.`)
      setBusy(false)
    }
  }

  const showPassword = mode !== 'forgotPassword'
  const showProviders = mode === 'login' || mode === 'signUp'
  const providers = [
    { id: 'google', label: 'Continue With Google', icon: <GoogleIcon /> },
    { id: 'apple', label: 'Continue With Apple', icon: <AppleIcon /> },
    { id: 'github', label: 'Continue With GitHub', icon: <GitHubIcon /> },
  ]
  const links = mode === 'login'
    ? <Typography level="body-sm">New to Suite? <Link component={RouterLink} to="/auth/sign-up">Sign Up</Link></Typography>
    : mode === 'signUp'
      ? <Typography level="body-sm">Already have an account? <Link component={RouterLink} to="/auth/login">Login</Link></Typography>
      : mode === 'forgotPassword'
        ? <Typography level="body-sm"><Link component={RouterLink} to="/auth/login">Back to Login</Link></Typography>
        : null

  return <Stack spacing={2.5}>
    <Stack spacing={0.75}>
      <Typography component="h1" level="h3">{config.title}</Typography>
      {mode === 'login' ? <Typography level="body-sm" sx={{ color: 'text.secondary' }}>Login to continue to Suite.</Typography> : null}
    </Stack>
    {error ? <Alert color="danger">{error}</Alert> : null}
    {message ? <Alert color="success">{message}</Alert> : null}
    {showProviders ? <>
      <Stack spacing={1}>
        {providers.map(({ id, label, icon }) => <Button key={id} variant="soft" color="neutral" fullWidth startDecorator={icon} onClick={() => loginWithProvider(id)} disabled={!client || busy} loading={busy}>
          {label}
        </Button>)}
      </Stack>
      <Divider>Or</Divider>
    </> : null}
    <form onSubmit={submit}>
      <Stack spacing={2}>
        {mode !== 'updatePassword' ? <FormControl required>
          <FormLabel>Email</FormLabel>
          <Input type="email" name="email" autoComplete="email" autoCapitalize="none" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </FormControl> : null}
        {showPassword ? <FormControl required>
          <FormLabel>{mode === 'updatePassword' ? 'New Password' : 'Password'}</FormLabel>
          <Input type="password" name="password" autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} />
        </FormControl> : null}
        {mode === 'login' ? <Stack direction="row" justifyContent="flex-end"><Link component={RouterLink} to="/auth/forgot-password" level="body-sm">Forgot Password?</Link></Stack> : null}
        <Button type="submit" fullWidth loading={busy} disabled={!client || busy}>{config.submit}</Button>
      </Stack>
    </form>
    {links}
  </Stack>
}
