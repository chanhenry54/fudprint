/** App identity shared by the root layout's metadata and the web app manifest (D-006). */
export const APP_NAME = 'fudprint'

/** The name under the home screen icon, where there's room for about 12 characters. */
export const APP_SHORT_NAME = 'fudprint'

// TODO: describe the product here once the requirements are written.
export const APP_DESCRIPTION = 'The fudprint web app.'

/**
 * Colors for the installed app's title bar and splash screen, which can't read CSS variables.
 * They copy `--surface` and `--background` from `src/app/globals.css` (D-007);
 * `src/app/theme.test.ts` fails if they drift.
 */
export const APP_COLORS = {
  light: {surface: '#ffffff', background: '#f7f7f5'},
  dark: {surface: '#1f2428', background: '#161a1d'},
} as const

/** The service worker's URL. It lives in `public/` so it can control the whole origin. */
export const SERVICE_WORKER_URL = '/sw.js'
