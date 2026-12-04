import { useCallback, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { PRIORITIES, Priority, Status, STATUSES, STATUS_LABELS, Task, TaskInput, TaskQuery } from '../api/types'
import { TaskCard } from '../components/TaskCard'
import { TaskForm } from '../components/TaskForm'
import { Button, Empty, ErrorMessage, Loading, Modal } from '../components/ui'

export function BoardPage() {
  const projectId = Number(useParams().id)
  const queryClient = useQueryClient()
  const [query, setQuery] = useState<TaskQuery>({ sort: 'createdAt', direction: 'ASC' })
  /** undefined = closed, null = creating, Task = editing */
  const [editing, setEditing] = useState<Task | null | undefined>(undefined)

  const tasks = useQuery({ queryKey: ['tasks', projectId, query], queryFn: () => api.tasks(projectId, query) })
  const summary = useQuery({ queryKey: ['summary', projectId], queryFn: () => api.summary(projectId) })
  const users = useQuery({ queryKey: ['users'], queryFn: api.users })

  const refresh = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ['tasks', projectId] }),
    queryClient.invalidateQueries({ queryKey: ['summary', projectId] }),
  ])

  const save = useMutation({
    mutationFn: (input: TaskInput) => editing ? api.updateTask(editing.id, input) : api.createTask(projectId, input),
    onSuccess: () => {
      setEditing(undefined)
      return refresh()
    },
  })
  const move = useMutation({
    mutationFn: ({ id, status }: { id: number; status: Status }) => api.setStatus(id, status),
    onSuccess: refresh,
  })
  const remove = useMutation({ mutationFn: api.deleteTask, onSuccess: refresh })

  const open = (task: Task | null) => {
    save.reset()
    setEditing(task)
  }
  const close = useCallback(() => setEditing(undefined), [])
  const actionError = move.error ?? remove.error

  return (
    <main>
      <Link to="/projects">← Projects</Link>
      <h1>Project board</h1>

      <section className="row summary" aria-label="Summary">
        {summary.isPending && <Loading />}
        {summary.error && <ErrorMessage error={summary.error} onRetry={() => summary.refetch()} />}
        {summary.data && (
          <>
            {STATUSES.map((s) => <span key={s}>{STATUS_LABELS[s]}: <b>{summary.data.counts[s]}</b></span>)}
            <span className={summary.data.overdue ? 'badge' : undefined}>Overdue: <b>{summary.data.overdue}</b></span>
          </>
        )}
      </section>

      <div className="row">
        <select aria-label="Filter by priority" value={query.priority ?? ''}
          onChange={(e) => setQuery({ ...query, priority: (e.target.value || undefined) as Priority | undefined })}>
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
        <select aria-label="Filter by assignee" value={query.assignee ?? ''}
          onChange={(e) => setQuery({ ...query, assignee: Number(e.target.value) || undefined })}>
          <option value="">All assignees</option>
          {users.data?.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <select aria-label="Sort" value={`${query.sort}:${query.direction}`}
          onChange={(e) => {
            const [sort, direction] = e.target.value.split(':') as [TaskQuery['sort'], TaskQuery['direction']]
            setQuery({ ...query, sort, direction })
          }}>
          <option value="createdAt:ASC">Oldest first</option>
          <option value="dueDate:ASC">Due date: soonest</option>
          <option value="dueDate:DESC">Due date: latest</option>
        </select>
        <Button onClick={() => open(null)}>New task</Button>
      </div>

      {users.isPending && <p className="muted">Loading assignees…</p>}
      {users.error && <ErrorMessage error={users.error} onRetry={() => users.refetch()} />}
      {actionError && <ErrorMessage error={actionError} />}
      {(move.isPending || remove.isPending) && <p role="status">Saving…</p>}
      {tasks.isPending && <Loading />}
      {tasks.error && <ErrorMessage error={tasks.error} onRetry={() => tasks.refetch()} />}

      {tasks.data && (
        <div className="board">
          {STATUSES.map((status) => {
            const column = tasks.data.filter((t) => t.status === status)
            return (
              <section key={status} aria-label={STATUS_LABELS[status]}>
                <h2>{STATUS_LABELS[status]}</h2>
                {column.length === 0 && <Empty>No tasks</Empty>}
                {column.map((task) => (
                  <TaskCard key={task.id} task={task} busy={move.isPending || remove.isPending}
                    onStatusChange={(next) => { remove.reset(); move.mutate({ id: task.id, status: next }) }}
                    onEdit={() => open(task)}
                    onDelete={() => {
                      if (window.confirm(`Delete "${task.title}"?`)) { move.reset(); remove.mutate(task.id) }
                    }} />
                ))}
              </section>
            )
          })}
        </div>
      )}

      {editing !== undefined && (
        <Modal title={editing ? 'Edit task' : 'New task'} onClose={close}>
          <TaskForm task={editing ?? undefined} users={users.data ?? []} saving={save.isPending}
            error={save.error} onSubmit={(input) => save.mutate(input)} />
        </Modal>
      )}
    </main>
  )
}
