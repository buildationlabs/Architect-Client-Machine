export type ConsoleMode = 'full' | 'radar-pwa';

/**
 * Resolves the active application console mode from NEXT_PUBLIC_CONSOLE_MODE.
 * Defaults to 'full' so standard client deployments remain unchanged.
 */
export function getConsoleMode(overrideMode?: string | null): ConsoleMode {
  const raw =
    overrideMode !== undefined
      ? overrideMode
      : typeof process !== 'undefined'
        ? process.env.NEXT_PUBLIC_CONSOLE_MODE
        : undefined;
  return raw === 'radar-pwa' ? 'radar-pwa' : 'full';
}

export function isRadarPwaMode(overrideMode?: string | null): boolean {
  return getConsoleMode(overrideMode) === 'radar-pwa';
}

/**
 * Routes accessible when NEXT_PUBLIC_CONSOLE_MODE === 'radar-pwa'.
 */
export const RADAR_PWA_ALLOWED_ROUTES = [
  '/admin/login',
  '/admin/opportunities',
  '/admin/lookup',
] as const;

export function isAllowedInRadarPwaMode(pathname: string): boolean {
  const normalized = (pathname || '/').trim().replace(/\/+$/, '') || '/';
  return RADAR_PWA_ALLOWED_ROUTES.some(
    (route) => normalized === route || normalized.startsWith(`${route}/`)
  );
}
