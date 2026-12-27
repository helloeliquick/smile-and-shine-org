import type { Metadata, Viewport } from 'next'
// Disabled Vercel Analytics to reduce bandwidth usage
// import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from 'next-themes'
import { Toaster } from 'sonner'
import { SmileAuthProvider } from '@/contexts/SmileAuthContext'
import ChatbotWrapper from '@/components/chatbot-wrapper'
import { PWAInstallPrompt } from '@/components/pwa-install-prompt'
import { OfflineIndicator } from '@/components/offline-indicator'
import { ErrorBoundary } from '@/components/error-boundary'
// Temporarily disabled to fix Server Components render error
// import { ServiceWorkerRegister } from '@/components/service-worker-register'
import Script from 'next/script'
import { Suspense } from 'react'
import './globals.css'

// Sentry is auto-instrumented via @sentry/nextjs SDK
// No manual import needed - it runs on app initialization

export const metadata: Metadata = {
  title: 'Smile & Shine Foundation | Empowering Communities in West Pokot, Kenya',
  description: 'Smile & Shine Foundation is a nonprofit organization empowering marginalized communities in West Pokot County, Kenya through advocacy, education, health promotion, environmental conservation and sustainable development. Join us in advancing dignity and building brighter futures.',
  generator: 'v0.app',
  keywords: [
    'Smile and Shine Foundation',
    'NGO Kenya',
    'nonprofit organization West Pokot',
    'community development Kenya',
    'women empowerment Kenya',
    'girls education Kenya',
    'menstrual health Kenya',
    'environmental conservation Kenya',
    'child protection Kenya',
    'youth empowerment Kenya',
    'SRHR Kenya',
    'budget advocacy Kenya',
    'nutrition Kenya',
    'governance Kenya',
    'community engagement',
    'sustainable development',
    'West Pokot County',
    'Kenya NGO',
    'charity organization Kenya',
    'dignity and inclusion',
    'community transformation',
  ],
  authors: [{ name: 'Smile & Shine Foundation' }],
  manifest: '/manifest.json',
  other: {
    'mobile-web-app-capable': 'yes',
  },
  openGraph: {
    title: 'Smile & Shine Foundation | Empowering Communities. Advancing Dignity.',
    description: 'We work alongside communities in West Pokot County, Kenya to advance dignity, protect rights, empower women and young people, and create opportunities for a healthier, safer and brighter future.',
    type: 'website',
    url: 'https://smileandshinefoundation.org',
    siteName: 'Smile & Shine Foundation',
    locale: 'en_US',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Smile & Shine Foundation - Empowering Communities',
      },
    ],
  },
  icons: {
    icon: [
      {
        url: '/smile-shine-logo.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        url: '/icon-192x192.png?v=3',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        url: '/icon-512x512.png?v=3',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
    apple: '/apple-icon.png?v=3',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#7041A6' },
    { media: '(prefers-color-scheme: dark)', color: '#7041A6' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' }}>
        {/* Google Analytics 4 */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-8WEBDPLKQ0"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-8WEBDPLKQ0');
          `}
        </Script>
        
        <SmileAuthProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <ErrorBoundary>
              <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
                {children}
              </Suspense>
              <Toaster position="bottom-right" />
              {/* Analytics disabled to reduce bandwidth usage */}
              {/* <Analytics /> */}
            </ErrorBoundary>
          </ThemeProvider>
        </SmileAuthProvider>
      </body>
    </html>
  )
}
