import { defineConfig, devices } from '@playwright/test'

// When E2E_API_URL is set (npm run test:e2e:api), the tests run against the
// full stack: Playwright starts the FastAPI back end and builds the front end
// with VITE_API_URL pointing at it. Otherwise the app uses localStorage.
const apiUrl = process.env.E2E_API_URL
const useApi = Boolean(apiUrl)

const backendServer = {
  command: 'cd backend && python3 -m uvicorn app.main:app --port 8000',
  url: `${apiUrl}/api/health`,
  reuseExistingServer: !process.env.CI,
  timeout: 60_000,
  env: { TASKS_DB: 'e2e-tasks.db' },
}

const frontendEnv: Record<string, string> = useApi ? { VITE_API_URL: apiUrl as string } : {}

const frontendServer = {
  command: 'npm run build && npm run preview -- --port 4173 --strictPort',
  url: 'http://localhost:4173/',
  reuseExistingServer: !process.env.CI,
  timeout: 120_000,
  env: frontendEnv,
}

export default defineConfig({
  testDir: './tests',
  // All API-mode tests share one database, so run them one at a time.
  fullyParallel: !useApi,
  workers: useApi ? 1 : undefined,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4173/',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: useApi ? [backendServer, frontendServer] : [frontendServer],
})
