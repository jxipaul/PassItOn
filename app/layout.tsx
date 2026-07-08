import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { FloatingChatbox } from "@/components/floating-chatbox"

export const metadata: Metadata = {
  title: "PassItOn — Share What You Don't Need",
  description: "PassItOn connects people who want to give away items with those who need them. Donate freely or list items for a small price.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <FloatingChatbox />
        </ThemeProvider>
      </body>
    </html>
  )
}
