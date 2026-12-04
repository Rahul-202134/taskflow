import { FormEvent, useState } from 'react'
import { ApiError } from '../api/client'
import { PRIORITIES, Priority, Status, STATUSES, STATUS_LABELS, Task, TaskInput, User } from '../api/types'
import { Button, ErrorMessage, Field } from './ui'

interface Props {
  task?: Task
  users: User[]
  saving: boolean
  error: Error | null
  onSubmit: (input: TaskInput) => void
}

const today = () => {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

export function TaskForm({ task, users, saving, error, onSubmit }: Props) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState<Status>(task?.status ?? 'TODO')
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'MEDIUM')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [assigneeId, setAssigneeId] = useState(task?.assignee ? String(task.assignee.id) : '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const serverErrors = error instanceof ApiError ? error.fieldErrors : {}
  const fieldError = (name: string) => errors[name] ?? serverErrors[name]

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!title.trim()) next.title = 'Title is required'
    else if (title.trim().length > 120) next.title = 'Title must be at most 120 characters'
    if (!task && dueDate && dueDate < today()) next.dueDate = 'Due date cannot be in the past'
    setErrors(next)
    if (Object.keys(next).length) return
    onSubmit({
      title: title.trim(),
      description: description.trim() || null,
      status,
      priority,
      dueDate: dueDate || null,
      assigneeId: assigneeId ? Number(assigneeId) : null,
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      {error && <ErrorMessage error={error} />}
      <Field label="Title" error={fieldError('title')}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>
      <Field label="Description" error={fieldError('description')}>
        <textarea value={description} maxLength={2000} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      <Field label="Status">
        <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </Field>
      <Field label="Priority">
        <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
      </Field>
      <Field label="Due date" error={fieldError('dueDate')}>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </Field>
      <Field label="Assignee" error={fieldError('assigneeId')}>
        <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
          <option value="">Unassigned</option>
          {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </Field>
      <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save task'}</Button>
    </form>
  )
}
