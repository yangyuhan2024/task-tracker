// The shape of one task, and the three filter options.
export type Task = {
  id: string
  title: string
  done: boolean
  createdAt: number
}

export type Filter = 'all' | 'active' | 'done'
