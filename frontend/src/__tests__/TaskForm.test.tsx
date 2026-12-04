import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TaskForm } from '../components/TaskForm'

const setup = () => {
  const onSubmit = jest.fn()
  render(<TaskForm users={[]} saving={false} error={null} onSubmit={onSubmit} />)
  return onSubmit
}

test('requires a title', async () => {
  const onSubmit = setup()
  await userEvent.click(screen.getByRole('button', { name: 'Save task' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Title is required')
  expect(onSubmit).not.toHaveBeenCalled()
})

test('submits trimmed values with defaults', async () => {
  const onSubmit = setup()
  await userEvent.type(screen.getByLabelText('Title'), '  Ship it  ')
  await userEvent.click(screen.getByRole('button', { name: 'Save task' }))
  expect(onSubmit).toHaveBeenCalledWith({
    title: 'Ship it', description: null, status: 'TODO', priority: 'MEDIUM', dueDate: null, assigneeId: null,
  })
})
