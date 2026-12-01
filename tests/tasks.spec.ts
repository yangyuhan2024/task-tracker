import { test, expect } from '@playwright/test'

// Set when the tests run against the FastAPI back end (npm run test:e2e:api).
const API_URL = process.env.E2E_API_URL

// Each test starts with no tasks: a fresh browser has empty storage, and in
// API mode we delete any tasks left in the test database first.
test.beforeEach(async ({ page, request }) => {
  if (API_URL) {
    const response = await request.get(`${API_URL}/api/tasks`)
    const tasks: { id: string }[] = await response.json()
    for (const task of tasks) {
      await request.delete(`${API_URL}/api/tasks/${task.id}`)
    }
  }
  await page.goto('./')
  await expect(page.getByText('Loading tasks…')).toHaveCount(0)
})

test('adds a new task', async ({ page }) => {
  await page.getByLabel('New task').fill('Write README')
  await page.getByRole('button', { name: 'Add' }).click()

  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByText('Write README')).toBeVisible()
  await expect(page.getByText('1 task left')).toBeVisible()
})

test('shows an error when the task is empty', async ({ page }) => {
  await page.getByRole('button', { name: 'Add' }).click()

  await expect(page.getByRole('alert')).toHaveText('Please enter a task.')
  await expect(page.getByRole('listitem')).toHaveCount(0)
})

test('marks a task as completed', async ({ page }) => {
  await page.getByLabel('New task').fill('Buy milk')
  await page.getByRole('button', { name: 'Add' }).click()

  await page.getByRole('checkbox').check()

  await expect(page.getByRole('checkbox')).toBeChecked()
  await expect(page.getByText('0 tasks left')).toBeVisible()
})

test('deletes a task', async ({ page }) => {
  await page.getByLabel('New task').fill('Old task')
  await page.getByRole('button', { name: 'Add' }).click()

  await page.getByRole('button', { name: 'Delete Old task' }).click()

  await expect(page.getByRole('listitem')).toHaveCount(0)
  await expect(page.getByText('No tasks to show.')).toBeVisible()
})

test('filters active and completed tasks', async ({ page }) => {
  const input = page.getByLabel('New task')
  await input.fill('Task A')
  await input.press('Enter')
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await input.fill('Task B')
  await input.press('Enter')
  await expect(page.getByRole('listitem')).toHaveCount(2)

  // Complete "Task A" only.
  await page.getByRole('listitem').filter({ hasText: 'Task A' }).getByRole('checkbox').check()

  await page.getByRole('button', { name: 'Active' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByText('Task B')).toBeVisible()

  await page.getByRole('button', { name: 'Completed', exact: true }).click()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByText('Task A')).toBeVisible()
})

test('keeps tasks after the page is reloaded', async ({ page }) => {
  await page.getByLabel('New task').fill('Saved task')
  await page.getByRole('button', { name: 'Add' }).click()

  await page.reload()

  await expect(page.getByText('Saved task')).toBeVisible()
})
