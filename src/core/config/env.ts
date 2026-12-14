interface BookHubRuntimeConfig {
  VITE_API_BASE_URL?: string;
  VITE_APP_TITLE?: string;
}

declare global {
  interface Window {
    __BOOKHUB_CONFIG__?: BookHubRuntimeConfig;
  }
}

function resolveEnvValue(key: keyof BookHubRuntimeConfig, fallback: string): string {
  const runtimeValue = typeof window !== 'undefined' ? window.__BOOKHUB_CONFIG__?.[key] : undefined;
  if (typeof runtimeValue === 'string' && runtimeValue.trim().length > 0) {
    return runtimeValue.trim();
  }

  const buildValue = import.meta.env[key];
  if (typeof buildValue === 'string' && buildValue.trim().length > 0) {
    return buildValue.trim();
  }

  return fallback;
}

export const env = {
  apiBaseUrl: resolveEnvValue('VITE_API_BASE_URL', 'http://localhost:8080/api/v1'),
  appTitle: resolveEnvValue('VITE_APP_TITLE', 'BookHub — Nhà Sách Trực Tuyến Chính Hãng'),
} as const;
