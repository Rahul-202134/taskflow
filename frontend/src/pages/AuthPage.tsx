import { FormEvent, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../api'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Button, ErrorMessage, Field } from '../components/ui'

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { token, expired, signIn } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const isRegister = mode === 'register'

  const submit = useMutation({
    mutationFn: async () => {
      if (isRegister) await api.register(form)
      return api.login({ email: form.email, password: form.password })
    },
    onSuccess: (result) => signIn(result.token),
  })

  if (token) return <Navigate to="/projects" replace />

  const serverErrors = submit.error instanceof ApiError ? submit.error.fieldErrors : {}
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (isRegister && !form.name.trim()) next.name = 'Name is required'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email'
    if (!form.password) next.password = 'Password is required'
    else if (isRegister && form.password.length < 8) next.password = 'Use at least 8 characters'
    setErrors(next)
    if (!Object.keys(next).length) submit.mutate()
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
      {submit.error && <ErrorMessage error={submit.error} />}
      <form onSubmit={onSubmit} noValidate>
        {isRegister && input('name', 'Name')}
        {input('email', 'Email', 'email')}
        {input('password', 'Password', 'password')}
        <Button type="submit" disabled={submit.isPending}>
          {submit.isPending ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}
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
