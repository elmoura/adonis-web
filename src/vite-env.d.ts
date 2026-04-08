/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL base da Hermes API (ex.: http://localhost:3000) */
  readonly VITE_API_BASE_URL?: string;
  /** App ID Meta (Facebook) para OAuth Business */
  readonly VITE_META_APP_ID?: string;
  /** Redirect URI registrada na Meta (OAuth callback) */
  readonly VITE_META_REDIRECT_URI?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
