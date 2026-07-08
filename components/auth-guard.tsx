"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredUserType?: "donor" | "recipient"
}

export function AuthGuard({ children, requiredUserType }: ProtectedRouteProps) {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    const userStr = localStorage.getItem("user")

    if (!token || !userStr) {
      router.push("/auth")
      return
    }

    try {
      const user = JSON.parse(userStr)

      if (requiredUserType && user.userType !== requiredUserType) {
        router.push("/auth")
        return
      }

      setIsAuthorized(true)
    } catch {
      router.push("/auth")
    } finally {
      setIsLoading(false)
    }
  }, [router, requiredUserType])

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return isAuthorized ? children : null
}
