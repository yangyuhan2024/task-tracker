import type { Task } from './types'
import { loadTasks, saveTasks } from './storage'

// One interface, two ways to store tasks:
// - the FastAPI back end (when VITE_API_URL is set), or
// - the browser's localStorage (used for the GitHub Pages demo).
export interface TaskStore {
  list(): Promise<Task[]>
  add(title: string): Promise<Task>
  setDone(id: string, done: boolean): Promise<Task>
  remove(id: string): Promise<void>
  clearCompleted(): Promise<void>
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  if (response.status === 204) {
    return undefined as T // "No Content": nothing to parse
  }
  return (await response.json()) as T
}

export function createApiStore(baseUrl: string): TaskStore {
  const tasksUrl = `${baseUrl.replace(/\/$/, '')}/api/tasks`
  const taskUrl = (id: string) => `${tasksUrl}/${encodeURIComponent(id)}`

  return {
    list: () => request<Task[]>(tasksUrl),
    add: (title) =>
      request<Task>(tasksUrl, {
        method: 'POST',
        body: JSON.stringify({ title }),
      }),
    setDone: (id, done) =>
      request<Task>(taskUrl(id), {
        method: 'PATCH',
        body: JSON.stringify({ done }),
      }),
    remove: (id) => request<void>(taskUrl(id), { method: 'DELETE' }),
    clearCompleted: async () => {
      await request(`${tasksUrl}/clear-completed`, { method: 'POST' })
    },
  }
}

export function createLocalStore(): TaskStore {
  return {
    list: async () => loadTasks(),
    add: async (title) => {
      const task: Task = {
        id: crypto.randomUUID(),
        title,
        done: false,
        createdAt: Date.now(),
      }
      saveTasks([task, ...loadTasks()])
      return task
    },
    setDone: async (id, done) => {
      const tasks = loadTasks().map((task) =>
        task.id === id ? { ...task, done } : task,
      )
      saveTasks(tasks)
      const updated = tasks.find((task) => task.id === id)
      if (!updated) throw new Error('Task not found')
      return updated
    },
    remove: async (id) => {
      saveTasks(loadTasks().filter((task) => task.id !== id))
    },
    clearCompleted: async () => {
      saveTasks(loadTasks().filter((task) => !task.done))
    },
  }
}

const apiUrl: string | undefined = import.meta.env.VITE_API_URL

export const usingApi = Boolean(apiUrl)
export const taskStore: TaskStore = apiUrl
  ? createApiStore(apiUrl)
  : createLocalStore()
