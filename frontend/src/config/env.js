function normalizeProjectEnvironment(value) {
  const normalized = String(value ?? 'DEV').trim().toUpperCase();

  if (normalized === 'PROD' || normalized === 'PRODUCTION') {
    return 'PROD';
  }

  return 'DEV';
}

function requiredEnv(value, name) {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }

  throw new Error(`${name} 환경변수가 필요합니다.`);
}

export const PROJECT_ENVIRONMENT = normalizeProjectEnvironment(import.meta.env.VITE_PROJECT_ENVIRONMENT);

export const API_BASE_URL = PROJECT_ENVIRONMENT === 'PROD'
  ? requiredEnv(import.meta.env.VITE_API_BASE_URL, 'VITE_API_BASE_URL')
  : (import.meta.env.VITE_DEV_API_BASE_URL ?? import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080');

export const WS_BASE_URL = PROJECT_ENVIRONMENT === 'PROD'
  ? requiredEnv(import.meta.env.VITE_WS_BASE_URL, 'VITE_WS_BASE_URL')
  : (import.meta.env.VITE_DEV_WS_BASE_URL ?? import.meta.env.VITE_WS_BASE_URL ?? 'ws://localhost:8080/ws');
