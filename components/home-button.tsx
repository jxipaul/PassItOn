"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Home } from "lucide-react"

export function HomeButton() {
  const router = useRouter()
  const [userType, setUserType] = useState<string | null>(null)

  useEffect(() => {
    const userStr = localStorage.getItem("user")
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        setUserType(user.userType)
      } catch {
        // Invalid user data
      }
    }
  }, [])

  const handleHomeClick = () => {
    if (userType === "donor") {
      router.push("/donor/dashboard")
    } else if (userType === "recipient") {
      router.push("/recipient/dashboard")
    } else {
      router.push("/")
    }
  }

  if (!userType) {
    return null
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleHomeClick}
      className="bg-transparent"
      title="Go to dashboard"
    >
      <Home className="h-4 w-4 mr-2" />
      Home
    </Button>
  )
}


