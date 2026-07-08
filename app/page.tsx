"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemeToggle } from "@/components/theme-toggle"

export default function LandingPage() {
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem("authToken")
    const userStr = localStorage.getItem("user")

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr)
        setIsLoggedIn(true)
        setUserRole(user.userType)
        // Redirect to appropriate dashboard
        if (user.userType === "donor") {
          router.push("/donor/dashboard")
        } else if (user.userType === "recipient") {
          router.push("/recipient/dashboard")
        }
      } catch {
        // Invalid user data
        localStorage.removeItem("authToken")
        localStorage.removeItem("user")
      }
    }
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-green-600 dark:text-green-400">PassItOn</h1>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              {!isLoggedIn && (
                <Button onClick={() => router.push("/auth")} className="bg-green-600 hover:bg-green-700">
                  Get Started
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4">Share What You Don't Need</h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            PassItOn connects people who want to give away items with those who need them. Give freely or for a tiny
            price.
          </p>
          {!isLoggedIn && (
            <Button onClick={() => router.push("/auth")} size="lg" className="bg-green-600 hover:bg-green-700">
              Start Sharing →
            </Button>
          )}
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <div className="text-3xl mb-2">🎁</div>
              <CardTitle>For Donors</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                List items you want to give away for free or a small price. Manage your listings and confirm when items
                are claimed.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardHeader>
              <div className="text-3xl mb-2">👥</div>
              <CardTitle>For Recipients</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Browse available items in your area, add them to your cart, and claim items via WhatsApp communication.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardHeader>
              <div className="text-3xl mb-2">⚡</div>
              <CardTitle>Easy & Fast</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Simple process: list items, browse, claim via WhatsApp, and complete the exchange directly.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        {!isLoggedIn && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
            <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">Ready to get started?</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">Join our community and start giving or receiving items today.</p>
            <Button onClick={() => router.push("/auth")} size="lg" className="bg-green-600 hover:bg-green-700">
              Create Account
            </Button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-black text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-lg font-semibold mb-2">PassItOn</h3>
          <p className="text-gray-400">Sharing is caring. Give what you don't need to those who do.</p>
        </div>
      </footer>
    </div>
  )
}
