import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// "pages" mode is used only when building for GitHub Pages,
// where the site lives under /task-tracker/ instead of the root.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'pages' ? '/task-tracker/' : '/',
}))
