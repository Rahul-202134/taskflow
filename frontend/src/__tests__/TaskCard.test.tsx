import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TaskCard } from '../components/TaskCard'
import type { Task } from '../api/types'

const task: Task = {
  id: 1, title: 'Write copy', description: null, status: 'TODO', priority: 'HIGH',
  dueDate: '2026-01-01', overdue: true, assignee: null,
}

test('highlights overdue tasks and reports status changes', async () => {
  const onStatusChange = jest.fn()
  render(<TaskCard task={task} onStatusChange={onStatusChange} onEdit={jest.fn()} onDelete={jest.fn()} />)

  expect(screen.getByText('Overdue')).toBeInTheDocument()
  await userEvent.selectOptions(screen.getByLabelText('Status of Write copy'), 'DONE')
  expect(onStatusChange).toHaveBeenCalledWith('DONE')
})
