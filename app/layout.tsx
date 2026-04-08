import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

export const metadata: Metadata = {
  title: "Titan Auctions | Africa's Premier Heavy Equipment Auction Platform",
  description:
    "Bid on excavators, cranes, dump trucks & more — direct from South Africa's top operators. Titan Auctions is the premier heavy machinery auction marketplace.",
  keywords: [
    'heavy equipment auction',
    'construction machinery',
    'excavators',
    'dump trucks',
    'cranes',
    'South Africa',
    'mining equipment',
  ],
  openGraph: {
    title: "Titan Auctions | Africa's Premier Heavy Equipment Auction Platform",
    description:
      "Bid on excavators, cranes, dump trucks & more — direct from South Africa's top operators.",
    type: 'website',
    url: 'https://your-domain.com',
    siteName: 'Titan Auctions',
  },
}

export const viewport: Viewport = {
  themeColor: '#CC0000',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} font-sans antialiased min-h-screen flex flex-col`}
      >
        <Navbar />


   <main className="flex-1 pt-[64px]">{children}</main>

        <Footer />

        <Toaster position="top-right" richColors />

        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}