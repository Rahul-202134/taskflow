import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PRIORITIES, Priority, Status, STATUSES, STATUS_LABELS, Task, TaskInput, TaskQuery } from '../api/types'
import { TaskCard } from '../components/TaskCard'
import { TaskForm } from '../components/TaskForm'
import { Button, Empty, ErrorMessage, Loading, Modal } from '../components/ui'
import {
  RequestError, useDeleteTaskMutation, useSaveTaskMutation, useSetStatusMutation, useSummaryQuery, useTasksQuery, useUsersQuery,
} from '../store/apiSlice'

export function BoardPage() {
  const projectId = Number(useParams().id)
  const [query, setQuery] = useState<TaskQuery>({ sort: 'createdAt', direction: 'ASC' })
  /** undefined = closed, null = creating, Task = editing */
  const [editing, setEditing] = useState<Task | null | undefined>(undefined)

  // currentData: never show another filter's or project's results while loading.
  const tasks = useTasksQuery({ projectId, query })
  const summary = useSummaryQuery(projectId)
  const users = useUsersQuery()
  const [saveTask, save] = useSaveTaskMutation()
  const [setStatus, move] = useSetStatusMutation()
  const [deleteTask, remove] = useDeleteTaskMutation()
  const board = tasks.currentData
  const counts = summary.currentData
  const busy = move.isLoading || remove.isLoading

  const submit = async (input: TaskInput) => {
    const result = await saveTask({ projectId, taskId: editing?.id, input })
    if (!('error' in result)) setEditing(undefined)
  }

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
        {summary.isLoading && <Loading />}
        {summary.error && <ErrorMessage error={summary.error} onRetry={() => summary.refetch()} />}
        {counts && (
          <>
            {STATUSES.map((s) => <span key={s}>{STATUS_LABELS[s]}: <b>{counts.counts[s]}</b></span>)}
            <span className={counts.overdue ? 'badge' : undefined}>Overdue: <b>{counts.overdue}</b></span>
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

      {users.isLoading && <p className="muted">Loading assignees…</p>}
      {users.error && <ErrorMessage error={users.error} onRetry={() => users.refetch()} />}
      {actionError && <ErrorMessage error={actionError} />}
      {busy && <p role="status">Saving…</p>}
      {tasks.isFetching && !board && <Loading />}
      {tasks.error && <ErrorMessage error={tasks.error} onRetry={() => tasks.refetch()} />}

      {board && (
        <div className="board">
          {STATUSES.map((status) => {
            const column = board.filter((t) => t.status === status)
            return (
              <section key={status} aria-label={STATUS_LABELS[status]}>
                <h2>{STATUS_LABELS[status]}</h2>
                {column.length === 0 && <Empty>No tasks</Empty>}
                {column.map((task) => (
                  <TaskCard key={task.id} task={task} busy={busy}
                    onStatusChange={(next) => { remove.reset(); void setStatus({ id: task.id, status: next }) }}
                    onEdit={() => open(task)}
                    onDelete={() => {
                      if (window.confirm(`Delete "${task.title}"?`)) { move.reset(); void deleteTask(task.id) }
                    }} />
                ))}
              </section>
            )
          })}
        </div>
      )}

      {editing !== undefined && (
        <Modal title={editing ? 'Edit task' : 'New task'} onClose={close}>
          <TaskForm task={editing ?? undefined} users={users.data ?? []} saving={save.isLoading}
            error={(save.error as RequestError | undefined) ?? null} onSubmit={submit} />
        </Modal>
      )}
    </main>
  )
}
