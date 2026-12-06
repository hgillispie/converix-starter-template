/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CONVERIX_MODE?: string;
  readonly VITE_CONVERIX_API_URL?: string;
  readonly VITE_CONVERIX_API_KEY?: string;
  readonly VITE_AIRLINE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
