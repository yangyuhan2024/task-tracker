/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the FastAPI back end. When unset, tasks are kept in the browser. */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
