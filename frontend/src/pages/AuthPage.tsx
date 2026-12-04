import { FormEvent, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { startSession, useAppDispatch, useAppSelector } from '../store'
import { RequestError, useLoginMutation, useRegisterMutation } from '../store/apiSlice'
import { Button, ErrorMessage, Field } from '../components/ui'

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { token, expired } = useAppSelector((s) => s.auth)
  const dispatch = useAppDispatch()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const isRegister = mode === 'register'

  const [register, registration] = useRegisterMutation()
  const [login, session] = useLoginMutation()
  const pending = registration.isLoading || session.isLoading
  const error = (registration.error ?? session.error) as RequestError | undefined

  const authenticate = async () => {
    registration.reset()
    session.reset()
    if (isRegister && 'error' in (await register(form))) return
    const result = await login({ email: form.email, password: form.password })
    if (result.data) dispatch(startSession(result.data.token))
  }

  if (token) return <Navigate to="/projects" replace />

  const serverErrors = error?.fieldErrors ?? {}
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (isRegister && !form.name.trim()) next.name = 'Name is required'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email'
    if (!form.password) next.password = 'Password is required'
    else if (isRegister && form.password.length < 8) next.password = 'Use at least 8 characters'
    setErrors(next)
    if (!Object.keys(next).length) void authenticate()
  }

  const input = (key: keyof typeof form, label: string, type = 'text') => (
    <Field label={label} error={errors[key] ?? serverErrors[key]}>
      <input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </Field>
  )

  return (
    <main className="narrow">
      <h1>{isRegister ? 'Create account' : 'Log in to TaskFlow'}</h1>
      {expired && <p role="status">Your session expired. Please log in again.</p>}
      {error && <ErrorMessage error={error} />}
      <form onSubmit={onSubmit} noValidate>
        {isRegister && input('name', 'Name')}
        {input('email', 'Email', 'email')}
        {input('password', 'Password', 'password')}
        <Button type="submit" disabled={pending}>
          {pending ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}
        </Button>
      </form>
      <p>
        {isRegister
          ? <Link to="/login">Already have an account? Log in</Link>
          : <Link to="/register">New here? Register</Link>}
      </p>
    </main>
  )
}
