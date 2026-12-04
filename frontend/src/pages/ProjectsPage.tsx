import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Empty, ErrorMessage, Field, Loading } from '../components/ui'
import { useCreateProjectMutation, useProjectsQuery } from '../store/apiSlice'

export function ProjectsPage() {
  const projects = useProjectsQuery()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [nameError, setNameError] = useState('')
  const [createProject, create] = useCreateProjectMutation()

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setNameError('Name is required')
    setNameError('')
    const result = await createProject({ name: name.trim(), description })
    if ('error' in result) return
    setName('')
    setDescription('')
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
        <Button type="submit" disabled={create.isLoading}>{create.isLoading ? 'Creating…' : 'Create project'}</Button>
      </form>
      {projects.isLoading && <Loading />}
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
