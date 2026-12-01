import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Filter, Task } from './types'
import { taskStore, usingApi } from './taskApi'
import './App.css'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'done', label: 'Completed' },
]

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [error, setError] = useState('')

  // Load tasks once, when the app starts (from the API or from the browser).
  useEffect(() => {
    let cancelled = false
    taskStore
      .list()
      .then((loaded) => {
        if (!cancelled) setTasks(loaded)
      })
      .catch(() => {
        if (!cancelled) setError('Could not load tasks. Is the server running?')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Please enter a task.')
      return
    }
    // Clear the box straight away, so a second task can be typed while the
    // first one is still being saved. If saving fails, put the text back.
    setTitle('')
    setError('')
    try {
      const newTask = await taskStore.add(trimmed)
      setTasks((current) => [newTask, ...current])
    } catch {
      setTitle(trimmed)
      setError('Could not save the task. Please try again.')
    }
  }

  // Optimistic update: tick the box straight away, then save.
  // If saving fails, put the box back the way it was.
  async function toggleTask(task: Task) {
    const done = !task.done
    const setDone = (value: boolean) =>
      setTasks((current) =>
        current.map((item) =>
          item.id === task.id ? { ...item, done: value } : item,
        ),
      )
    setDone(done)
    try {
      await taskStore.setDone(task.id, done)
    } catch {
      setDone(task.done)
      setError('Could not update the task. Please try again.')
    }
  }

  async function deleteTask(id: string) {
    try {
      await taskStore.remove(id)
      setTasks((current) => current.filter((task) => task.id !== id))
    } catch {
      setError('Could not delete the task. Please try again.')
    }
  }

  async function clearCompleted() {
    try {
      await taskStore.clearCompleted()
      setTasks((current) => current.filter((task) => !task.done))
    } catch {
      setError('Could not clear completed tasks. Please try again.')
    }
  }

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.done
    if (filter === 'done') return task.done
    return true
  })
  const remaining = tasks.filter((task) => !task.done).length
  const completed = tasks.length - remaining

  return (
    <main className="app">
      <h1>Task Tracker</h1>
      <p className="mode">
        {usingApi ? 'Saved on the server' : 'Saved in this browser'}
      </p>

      <form className="add-form" onSubmit={handleSubmit}>
        <label htmlFor="new-task" className="visually-hidden">
          New task
        </label>
        <input
          id="new-task"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="What needs to be done?"
          autoComplete="off"
          disabled={loading}
        />
        <button type="submit" disabled={loading}>
          Add
        </button>
      </form>

      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      <div className="filters" role="group" aria-label="Filter tasks">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="empty">Loading tasks…</p>
      ) : visibleTasks.length === 0 ? (
        <p className="empty">No tasks to show.</p>
      ) : (
        <ul className="task-list" aria-label="Tasks">
          {visibleTasks.map((task) => (
            <li key={task.id} className={task.done ? 'task done' : 'task'}>
              <label>
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => toggleTask(task)}
                />
                <span>{task.title}</span>
              </label>
              <button
                type="button"
                className="delete"
                aria-label={`Delete ${task.title}`}
                onClick={() => deleteTask(task.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer className="summary">
        <span>
          {remaining} {remaining === 1 ? 'task' : 'tasks'} left
        </span>
        <button
          type="button"
          onClick={clearCompleted}
          disabled={completed === 0}
        >
          Clear completed
        </button>
      </footer>
    </main>
  )
}

export default App
