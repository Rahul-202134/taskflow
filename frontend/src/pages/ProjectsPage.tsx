import { FormEvent, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { Button, Empty, ErrorMessage, Field, Loading } from '../components/ui'

export function ProjectsPage() {
  const queryClient = useQueryClient()
  const projects = useQuery({ queryKey: ['projects'], queryFn: api.projects })
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [nameError, setNameError] = useState('')
  const create = useMutation({
    mutationFn: api.createProject,
    onSuccess: () => {
      setName('')
      setDescription('')
      return queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setNameError('Name is required')
    setNameError('')
    create.mutate({ name: name.trim(), description })
  }

  return (
    <main>
      <h1>Your projects</h1>
      <form onSubmit={onSubmit} noValidate>
        {create.error && <ErrorMessage error={create.error} />}
        <Field label="Project name" error={nameError}>
          <input value={name} maxLength={120} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Description">
          <input value={description} maxLength={2000} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <Button type="submit" disabled={create.isPending}>{create.isPending ? 'Creating…' : 'Create project'}</Button>
      </form>
      {projects.isPending && <Loading />}
      {projects.error && <ErrorMessage error={projects.error} onRetry={() => projects.refetch()} />}
      {projects.data?.length === 0 && <Empty>No projects yet. Create your first one above.</Empty>}
      <ul className="list">
        {projects.data?.map((p) => (
          <li key={p.id} className="card">
            <Link to={`/projects/${p.id}`}>{p.name}</Link>
            {p.description && <p className="muted">{p.description}</p>}
          </li>
        ))}
      </ul>
    </main>
  )
}
