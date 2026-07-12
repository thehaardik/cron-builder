import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Cron Expression Builder - Build & Test Cron Schedules',
  description: 'Build and test cron expressions with visual interface. See when your cron will run next.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
