/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CHECKOUT_WEEKLY?: string;
  readonly VITE_CHECKOUT_SHIP_PASS?: string;
  readonly VITE_CHECKOUT_ANNUAL?: string;
  readonly VITE_WAITLIST_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
