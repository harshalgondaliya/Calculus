/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly CANONICAL_SITE?: string;
  readonly CANONICAL_BASE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
