import { Status, STATUSES, STATUS_LABELS, Task } from '../api/types'
import { Button } from './ui'

interface Props {
  task: Task
  busy?: boolean
  onStatusChange: (status: Status) => void
  onEdit: () => void
  onDelete: () => void
}

export function TaskCard({ task, busy, onStatusChange, onEdit, onDelete }: Props) {
  return (
    <article className={task.overdue ? 'card overdue' : 'card'}>
      <h3>{task.title}</h3>
      {task.description && <p>{task.description}</p>}
      <p className="muted">
        {task.priority} · {task.dueDate ?? 'No due date'} · {task.assignee?.name ?? 'Unassigned'}
      </p>
      {task.overdue && <strong className="badge">Overdue</strong>}
      <div className="row">
        <select aria-label={`Status of ${task.title}`} value={task.status} disabled={busy}
          onChange={(e) => onStatusChange(e.target.value as Status)}>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <Button variant="ghost" onClick={onEdit}>Edit</Button>
        <Button variant="danger" onClick={onDelete} disabled={busy}>Delete</Button>
      </div>
    </article>
  )
}
