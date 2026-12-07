/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of a Converix ground API. When unset, the SDK serves its bundled sample data. */
  readonly VITE_CONVERIX_API_URL?: string;
  readonly VITE_CONVERIX_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
