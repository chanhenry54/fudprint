import type {Metadata, Viewport} from 'next'
import Link from 'next/link'

import {Logo} from '@/components/logo'
import {ServiceWorkerRegistration} from '@/components/service-worker-registration'
import {APP_COLORS, APP_DESCRIPTION, APP_NAME, APP_SHORT_NAME} from '@/lib/app'

import './globals.css'

// The manifest link and the icon links come from app/manifest.ts and the icon files in app/.
export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: {default: APP_NAME, template: `%s · ${APP_NAME}`},
  description: APP_DESCRIPTION,
  // Added to an iPhone's home screen, the app opens full screen under this name (D-006).
  appleWebApp: {capable: true, title: APP_SHORT_NAME, statusBarStyle: 'default'},
  // Next emits only the standard `mobile-web-app-capable`; older iOS versions read this one.
  other: {'apple-mobile-web-app-capable': 'yes'},
  // Keep iOS from turning numbers and dates into phone number links.
  formatDetection: {telephone: false, date: false, address: false, email: false},
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    {media: '(prefers-color-scheme: light)', color: APP_COLORS.light.background},
    {media: '(prefers-color-scheme: dark)', color: APP_COLORS.dark.background},
  ],
}

const RootLayout: React.FC<LayoutProps<'/'>> = ({children}) => {
  return (
    <html lang="en">
      <body className="min-h-dvh font-sans antialiased">
        <header className="border-b border-border bg-background px-4 py-3">
          <Link href="/" className="block w-fit text-accent">
            <Logo className="h-8 w-auto" />
          </Link>
        </header>
        <main className="mx-auto max-w-5xl p-4">{children}</main>
        <ServiceWorkerRegistration />
      </body>
    </html>
  )
}

export default RootLayout
