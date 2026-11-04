import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProvider } from "@/components/theme-provider"
import "./globals.css"
import { isDemoMode } from "@/lib/demo/mock-client"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "EthioTech Dashboard - Startup Analytics Platform",
  description:
    "Comprehensive analytics dashboard for Ethiopian startups to track KPIs, funding, growth metrics, and ecosystem insights",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
        {isDemoMode() && (
          <div
            className="fixed bottom-3 right-3 z-50 rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-black shadow"
            title="No Supabase configured: seeded demo data in server memory"
          >
            DEMO MODE
          </div>
        )}
        <Analytics />
      </body>
    </html>
  )
}
