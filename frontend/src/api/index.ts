import { request } from './client'
import type { Page, Project, Status, Summary, Task, TaskInput, TaskQuery, User } from './types'

export const api = {
  register: (body: { name: string; email: string; password: string }) => request<User>('/auth/register', 'POST', body),
  login: (body: { email: string; password: string }) => request<{ token: string }>('/auth/login', 'POST', body),
  users: () => request<User[]>('/users'),
  projects: () => request<Project[]>('/projects'),
  createProject: (body: { name: string; description: string }) => request<Project>('/projects', 'POST', body),
  summary: (projectId: number) => request<Summary>(`/projects/${projectId}/summary`),

  /** The board shows every task, so walk all pages. */
  async tasks(projectId: number, query: TaskQuery): Promise<Task[]> {
    const all: Task[] = []
    let page = 0
    let totalPages = 1
    while (page < totalPages) {
      const params = new URLSearchParams({ sort: query.sort, direction: query.direction, page: String(page), size: '100' })
      if (query.priority) params.set('priority', query.priority)
      if (query.assignee) params.set('assignee', String(query.assignee))
      const result = await request<Page<Task>>(`/projects/${projectId}/tasks?${params}`)
      all.push(...result.items)
      totalPages = result.totalPages
      page++
    }
    return all
  },

  createTask: (projectId: number, body: TaskInput) => request<Task>(`/projects/${projectId}/tasks`, 'POST', body),
  updateTask: (id: number, body: TaskInput) => request<Task>(`/tasks/${id}`, 'PUT', body),
  setStatus: (id: number, status: Status) => request<Task>(`/tasks/${id}/status`, 'PATCH', { status }),
  deleteTask: (id: number) => request<void>(`/tasks/${id}`, 'DELETE'),
}
