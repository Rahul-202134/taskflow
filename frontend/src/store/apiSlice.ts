import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'
import { api } from '../api'
import { ApiError } from '../api/client'
import type { Project, Status, Summary, Task, TaskInput, TaskQuery, User } from '../api/types'

/** Plain object, because Redux state must be serializable. */
export interface RequestError {
  status: number
  message: string
  fieldErrors: Record<string, string>
}

async function run<T>(call: () => Promise<T>): Promise<{ data: T } | { error: RequestError }> {
  try {
    return { data: await call() }
  } catch (e) {
    const error = e instanceof ApiError ? e : new ApiError(0, 'Something went wrong')
    return { error: { status: error.status, message: error.message, fieldErrors: error.fieldErrors } }
  }
}

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fakeBaseQuery<RequestError>(),
  tagTypes: ['Projects', 'Tasks'],
  // Refetch when a page is revisited, so data does not go stale.
  refetchOnMountOrArgChange: true,
  endpoints: (build) => ({
    register: build.mutation<User, { name: string; email: string; password: string }>({
      queryFn: (body) => run(() => api.register(body)),
    }),
    login: build.mutation<{ token: string }, { email: string; password: string }>({
      queryFn: (body) => run(() => api.login(body)),
    }),
    users: build.query<User[], void>({ queryFn: () => run(api.users) }),
    projects: build.query<Project[], void>({ queryFn: () => run(api.projects), providesTags: ['Projects'] }),
    createProject: build.mutation<Project, { name: string; description: string }>({
      queryFn: (body) => run(() => api.createProject(body)),
      invalidatesTags: ['Projects'],
    }),
    summary: build.query<Summary, number>({
      queryFn: (projectId) => run(() => api.summary(projectId)),
      providesTags: ['Tasks'],
    }),
    tasks: build.query<Task[], { projectId: number; query: TaskQuery }>({
      queryFn: ({ projectId, query }) => run(() => api.tasks(projectId, query)),
      providesTags: ['Tasks'],
    }),
    saveTask: build.mutation<Task, { projectId: number; taskId?: number; input: TaskInput }>({
      queryFn: ({ projectId, taskId, input }) =>
        run(() => (taskId ? api.updateTask(taskId, input) : api.createTask(projectId, input))),
      invalidatesTags: ['Tasks'],
    }),
    setStatus: build.mutation<Task, { id: number; status: Status }>({
      queryFn: ({ id, status }) => run(() => api.setStatus(id, status)),
      invalidatesTags: ['Tasks'],
    }),
    deleteTask: build.mutation<null, number>({
      queryFn: (id) => run(async () => { await api.deleteTask(id); return null }),
      invalidatesTags: ['Tasks'],
    }),
  }),
})

export const {
  useRegisterMutation, useLoginMutation, useUsersQuery, useProjectsQuery, useCreateProjectMutation,
  useSummaryQuery, useTasksQuery, useSaveTaskMutation, useSetStatusMutation, useDeleteTaskMutation,
} = apiSlice
