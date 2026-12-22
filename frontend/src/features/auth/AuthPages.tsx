import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { decodeTokenRoles, defaultAppPath, useAuth } from '../../auth'
import { Field, Notice, SubmitButton, TextAreaField } from '../../shared/components/ui'
import { getError } from '../../shared/utils'

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-4 mt-12 w-auto max-w-lg space-y-4 rounded-lg border border-border bg-surface p-6 sm:mx-auto">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {children}
    </main>
  )
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const newRoles = await login(String(data.get('email')), String(data.get('password')))
      navigate(defaultAppPath(newRoles), { replace: true })
    } catch (reason) {
      setError(getError(reason))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout title="Sign in">
      {error && <Notice error>{error}</Notice>}
      <form className="space-y-4" onSubmit={submit}>
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Password" name="password" type="password" required autoComplete="current-password" />
        <SubmitButton disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</SubmitButton>
      </form>
      <button
        type="button"
        className="w-full rounded-lg border border-border bg-soft px-4 py-2 text-foreground transition hover:border-primary"
        onClick={() => window.location.assign('/oauth2/authorization/google')}
      >
        Continue with Google
      </button>
      <p className="text-muted">Need an account? <Link className="text-primary underline" to="/register">Register</Link></p>
    </AuthLayout>
  )
}

export function OAuthCallbackPage() {
  const { acceptAccessToken } = useAuth()
  const navigate = useNavigate()
  const callbackHandled = useRef(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (callbackHandled.current) return
    callbackHandled.current = true

    const url = new URL(window.location.href)
    const token = url.searchParams.get('accessToken')
    window.history.replaceState(null, '', '/oauth2/callback')

    if (!token) {
      setError('Google sign-in did not return an access token. Please try again.')
      return
    }

    navigate(defaultAppPath(acceptAccessToken(token)), { replace: true })
  }, [acceptAccessToken, navigate])

  if (error) {
    return (
      <AuthLayout title="Sign-in failed">
        <Notice error>{error}</Notice>
        <Link className="text-primary underline" to="/login">Return to sign in</Link>
      </AuthLayout>
    )
  }

  return <div className="flex min-h-screen items-center justify-center" role="status">Completing sign-in…</div>
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await register(String(data.get('name')), String(data.get('email')), String(data.get('password')))
      navigate('/get-started', { replace: true })
    } catch (reason) {
      setError(getError(reason))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout title="Create an account">
      {error && <Notice error>{error}</Notice>}
      <form className="space-y-4" onSubmit={submit}>
        <Field label="Name" name="name" required autoComplete="name" />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Password" name="password" type="password" required minLength={8} autoComplete="new-password" />
        <SubmitButton disabled={busy}>{busy ? 'Creating account…' : 'Register'}</SubmitButton>
      </form>
      <p className="text-muted">Already registered? <Link className="text-primary underline" to="/login">Sign in</Link></p>
    </AuthLayout>
  )
}

export function GetStartedPage() {
  const { accessToken, roles, refreshAccessToken } = useAuth()
  const navigate = useNavigate()
  const [choice, setChoice] = useState<'create' | 'join' | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      if (choice === 'create') {
        await api.post('/auth/v1/create-hospital', {
          name: String(data.get('name')),
          address: String(data.get('address')),
        })
      } else {
        await api.post('/auth/v1/join-with-code', { code: String(data.get('code')) })
      }
      const token = await refreshAccessToken()
      const updatedRoles = decodeTokenRoles(token)
      if (updatedRoles.length === 0) throw new Error('The account role was not updated. Please try again.')
      navigate(defaultAppPath(updatedRoles), { replace: true })
    } catch (reason) {
      setError(getError(reason))
    } finally {
      setBusy(false)
    }
  }

  if (!accessToken) return <Navigate to="/login" replace />
  if (roles.length > 0) return <Navigate to={defaultAppPath(roles)} replace />

  return (
    <main className="mx-auto mt-12 w-full max-w-2xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold">Get Started</h1>
      {!choice ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <button onClick={() => setChoice('create')} className="rounded-lg border border-border bg-surface p-8 text-left text-lg font-medium transition hover:border-primary">Create Hospital</button>
          <button onClick={() => setChoice('join')} className="rounded-lg border border-border bg-surface p-8 text-left text-lg font-medium transition hover:border-primary">Join as Staff</button>
        </div>
      ) : (
        <section className="rounded-lg border border-border bg-surface p-6">
          <h2 className="mb-4 text-xl font-medium">{choice === 'create' ? 'Create Hospital' : 'Join as Staff'}</h2>
          {error && <Notice error>{error}</Notice>}
          <form onSubmit={submit} className="mt-4 space-y-4">
            {choice === 'create' ? (
              <>
                <Field label="Hospital name" name="name" required />
                <TextAreaField label="Address" name="address" required rows={3} />
              </>
            ) : <Field label="Invite code" name="code" required />}
            <div className="flex gap-3">
              <SubmitButton disabled={busy}>{busy ? 'Submitting…' : choice === 'create' ? 'Create Hospital' : 'Join as Staff'}</SubmitButton>
              <button type="button" className="rounded-lg border border-border bg-soft px-4 py-2 transition hover:border-primary" onClick={() => { setChoice(null); setError('') }}>Back</button>
            </div>
          </form>
        </section>
      )}
    </main>
  )
}
