import type { Task } from './types'

// The key under which tasks are saved in the browser.
const STORAGE_KEY = 'task-tracker.tasks'

// Read saved tasks. If nothing is saved, or the data is broken, start empty.
export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const data: unknown = JSON.parse(raw)
    return Array.isArray(data) ? (data as Task[]) : []
  } catch {
    return []
  }
}

// Save the current list of tasks.
export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // Storage can be blocked (for example in private mode); the app still works.
  }
}
