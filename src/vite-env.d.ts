/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Converix API. When unset, the SDK serves its bundled sample data. */
  readonly VITE_CONVERIX_API_URL?: string;
  readonly VITE_CONVERIX_API_KEY?: string;
  /** The airline this workspace builds for, for example "aurora". */
  readonly VITE_CONVERIX_AIRLINE?: string;
  /** Shown in the sidebar, for example "Converix sandbox". */
  readonly VITE_CONVERIX_ENV_NAME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
