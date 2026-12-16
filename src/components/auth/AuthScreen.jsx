import { useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router'
import Alert from '@mui/joy/Alert'
import Button from '@mui/joy/Button'
import FormControl from '@mui/joy/FormControl'
import FormLabel from '@mui/joy/FormLabel'
import Input from '@mui/joy/Input'
import Link from '@mui/joy/Link'
import Stack from '@mui/joy/Stack'
import Typography from '@mui/joy/Typography'
import { useAuth } from '../../providers/AuthProvider.jsx'
import { defaultSolution } from '../../schema/solutions/index.js'

const routes = {
  signIn: { title: 'Sign In', submit: 'Sign In' },
  signUp: { title: 'Create Your Account', submit: 'Create Account' },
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
      if (mode === 'signIn') {
        const { error: authError } = await client.auth.signInWithPassword({ email, password })
        if (authError) throw authError
        navigate(location.state?.from?.pathname ?? `/${defaultSolution}`, { replace: true })
      } else if (mode === 'signUp') {
        const { data, error: authError } = await client.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/sign-in` },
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

  const showPassword = mode !== 'forgotPassword'
  const links = mode === 'signIn'
    ? <Typography level="body-sm">New to Suite? <Link component={RouterLink} to="/auth/sign-up">Create an account</Link></Typography>
    : mode === 'signUp'
      ? <Typography level="body-sm">Already have an account? <Link component={RouterLink} to="/auth/sign-in">Sign in</Link></Typography>
      : mode === 'forgotPassword'
        ? <Typography level="body-sm"><Link component={RouterLink} to="/auth/sign-in">Back to sign in</Link></Typography>
        : null

  return <Stack spacing={2.5}>
    <Stack spacing={0.75}>
      <Typography component="h1" level="h3">{config.title}</Typography>
      {mode === 'signIn' ? <Typography level="body-sm" sx={{ color: 'text.secondary' }}>Sign in to continue to Suite.</Typography> : null}
    </Stack>
    {error ? <Alert color="danger">{error}</Alert> : null}
    {message ? <Alert color="success">{message}</Alert> : null}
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
        {mode === 'signIn' ? <Stack direction="row" justifyContent="flex-end"><Link component={RouterLink} to="/auth/forgot-password" level="body-sm">Forgot Password?</Link></Stack> : null}
        <Button type="submit" fullWidth loading={busy} disabled={!client || busy}>{config.submit}</Button>
      </Stack>
    </form>
    {links}
  </Stack>
}
