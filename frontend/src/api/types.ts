export const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'] as const
export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const
export type Status = (typeof STATUSES)[number]
export type Priority = (typeof PRIORITIES)[number]
export const STATUS_LABELS: Record<Status, string> = { TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done' }

export interface User { id: number; name: string; email: string }
export interface Project { id: number; name: string; description: string | null }
export interface Task {
  id: number
  title: string
  description: string | null
  status: Status
  priority: Priority
  dueDate: string | null
  overdue: boolean
  assignee: User | null
}
export interface TaskInput {
  title: string
  description: string | null
  status: Status
  priority: Priority
  dueDate: string | null
  assigneeId: number | null
}
export interface TaskQuery { priority?: Priority; assignee?: number; sort: 'createdAt' | 'dueDate'; direction: 'ASC' | 'DESC' }
export interface Summary { counts: Record<Status, number>; overdue: number }
export interface Page<T> { items: T[]; totalPages: number }
